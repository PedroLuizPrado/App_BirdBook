import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
} from 'firebase/firestore';

import { COLORS, Card } from '../components/UI';
import { auth, db } from '../config/firebaseConfig';

type LogItem = {
  id: string;
  title?: string;
  content?: string;
  sent?: boolean;
  createdAt?: Timestamp | null;
  sentAt?: Timestamp | null;
};

export default function HistoryScreen() {
  const u = auth.currentUser;

  const [items, setItems] = React.useState<LogItem[]>([]);
  const [refreshing, setRefreshing] = React.useState(false);

  // stream dos diários; filtramos sent===true no CLIENTE
  React.useEffect(() => {
    if (!u?.uid) return;

    // Sem where('sent','==',true) para evitar índice composto
    const q = query(
      collection(db, 'logs'),
      where('userId', '==', u.uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const arr: LogItem[] = [];
        snap.forEach((doc) => {
          const d = doc.data() as any;
          arr.push({
            id: doc.id,
            title: d?.title,
            content: d?.content,
            sent: d?.sent === true,
            createdAt: d?.createdAt ?? null,
            sentAt: d?.sentAt ?? null,
          });
        });
        // mostra apenas os enviados
        setItems(arr.filter((it) => it.sent));
      },
      (err) => {
        console.log('History onSnapshot error:', err);
        setItems([]);
      }
    );

    return () => unsub();
  }, [u?.uid]);

  const onRefresh = React.useCallback(() => {
    // o onSnapshot já mantém a lista atualizada; aqui é só feedback visual
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 400);
  }, []);

  function fmtDate(ts?: Timestamp | null) {
    if (!ts?.toDate) return '';
    return ts.toDate().toLocaleDateString();
  }

  function firstLine(t?: string) {
    const s = (t || '').trim();
    if (!s) return 'Diário de Bordo';
    const line = s.split('\n')[0];
    return line.length > 70 ? line.slice(0, 70) + '…' : line;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Faixa verde com título */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Histórico de Bordo</Text>
        </View>

        {/* Vazamento branco + lista */}
        <Card style={styles.sheet}>
          {items.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Ionicons name="document-text-outline" size={18} color={COLORS.gray600} />
              <Text style={styles.emptyText}>Você ainda não enviou nenhum diário.</Text>
            </Card>
          ) : (
            <FlatList
              data={items}
              keyExtractor={(it) => it.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
              renderItem={({ item }) => (
                <View style={styles.row}>
                  <View style={styles.iconBox}>
                    <Ionicons name="checkbox-outline" size={18} color={COLORS.gray900} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={styles.rowTitle}>
                      {item.title || firstLine(item.content)}
                    </Text>
                    <Text style={styles.rowSubtitle}>
                      Enviado em {fmtDate(item.sentAt || item.createdAt)}
                    </Text>
                  </View>
                </View>
              )}
            />
          )}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: COLORS.green,
    paddingTop: 28,
    paddingBottom: 28,
    paddingHorizontal: 16,
  },
  heroTitle: { color: COLORS.white, fontSize: 22, fontWeight: '800' },

  sheet: {
    marginTop: -22,
    marginHorizontal: 12,
    padding: 14,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 10,
  },

  row: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E6E6E6',
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },

  iconBox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#D6D6D6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    backgroundColor: COLORS.white,
  },

  rowTitle: { fontWeight: '800', color: COLORS.gray900, fontSize: 14 },
  rowSubtitle: { color: COLORS.gray600, fontSize: 12, marginTop: 2 },

  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E6E6E6',
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  emptyText: { color: COLORS.gray600, fontSize: 12 },
});
