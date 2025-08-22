import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Pressable,
  FlatList,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  Timestamp,
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
  limit,
  getDocs,
} from 'firebase/firestore';
import { signOut } from 'firebase/auth';

import Avatar from '../components/Avatar';
import { Card, COLORS } from '../components/UI';
import { auth, db } from '../config/firebaseConfig';

type LogItem = {
  id: string;
  title?: string;
  content?: string;
  createdAt?: Timestamp | null;
};

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const u = auth.currentUser;

  const displayName = u?.displayName || u?.email || 'Usuário';
  const firstName = displayName?.split(' ')[0] || u?.email?.split('@')[0] || 'Usuário';

  const [recentLogs, setRecentLogs] = React.useState<LogItem[]>([]);
  const [refreshing, setRefreshing] = React.useState(false);

  // STREAM dos 5 últimos diários (lendo "content" e "title")
  React.useEffect(() => {
    if (!u?.uid) return;
    const q = query(
      collection(db, 'logs'),
      where('userId', '==', u.uid),
      orderBy('createdAt', 'desc'),
      limit(5)
    );
    const unsub = onSnapshot(q, (snap) => {
      const arr: LogItem[] = [];
      snap.forEach((doc) => {
        const d = doc.data() as any;
        arr.push({
          id: doc.id,
          title: d?.title,
          content: d?.content,
          createdAt: d?.createdAt ?? null,
        });
      });
      setRecentLogs(arr);
    });
    return () => unsub();
  }, [u?.uid]);

  // pull-to-refresh
  const onRefresh = React.useCallback(async () => {
    if (!u?.uid) return;
    try {
      setRefreshing(true);
      const q = query(
        collection(db, 'logs'),
        where('userId', '==', u.uid),
        orderBy('createdAt', 'desc'),
        limit(5)
      );
      const snap = await getDocs(q);
      const arr: LogItem[] = [];
      snap.forEach((doc) => {
        const d = doc.data() as any;
        arr.push({
          id: doc.id,
          title: d?.title,
          content: d?.content,
          createdAt: d?.createdAt ?? null,
        });
      });
      setRecentLogs(arr);
    } finally {
      setRefreshing(false);
    }
  }, [u?.uid]);

  function fmtDate(ts?: Timestamp | null) {
    if (!ts?.toDate) return '';
    return ts.toDate().toLocaleDateString();
  }

  function preview(t?: string) {
    const s = (t || '').trim();
    if (!s) return 'Sem conteúdo';
    const first = s.split('\n')[0];
    return first.length > 90 ? first.slice(0, 90) + '…' : first;
  }

  async function handleSignOut() {
    try {
      await signOut(auth);
      // RootNavigator já leva para Login quando user = null
    } catch (e: any) {
      console.warn('Erro ao sair:', e?.message || String(e));
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.gray100 }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Cabeçalho */}
        <View style={styles.headerPad}>
          <View style={styles.headerRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Avatar name={displayName} size={44} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.hello}>Olá, {firstName}!</Text>
                <Text style={styles.subtitle}>O que você gostaria de fazer hoje?</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Pressable hitSlop={8}>
                <Ionicons name="notifications-outline" size={22} color={COLORS.gray900} />
              </Pressable>
              <Pressable hitSlop={8} onPress={handleSignOut}>
                <Ionicons name="power-outline" size={22} color="#d32f2f" />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Pergunta */}
        <View style={styles.contentPad}>
          <Text style={styles.sectionSmallTitle}>
            Vamos por em dia seu diário{'\n'}de bordo?
          </Text>
        </View>

        {/* Ações */}
        <View style={styles.actionsWrap}>
          <Pressable onPress={() => navigation.navigate('NewLog')} style={{ width: '100%' }}>
            <Card style={[styles.actionCard, styles.actionBig, { backgroundColor: '#B7EFC0' }]}>
              <View style={styles.actionIcon}>
                <Ionicons name="document-outline" size={26} color={COLORS.gray900} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionTitle, { color: '#077C36' }]}>Diário de Bordo</Text>
                <Text style={styles.actionSubtitle}>Escreva seu diário de bordo aqui</Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color={COLORS.gray700} />
            </Card>
          </Pressable>

          <Pressable onPress={() => navigation.navigate('History')} style={{ width: '100%' }}>
            <Card style={[styles.actionCard, styles.actionBig, { backgroundColor: '#D9D9D9' }]}>
              <View style={styles.actionIcon}>
                <Ionicons name="folder-open-outline" size={26} color={COLORS.gray900} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionTitle, { color: '#077C36' }]}>Histórico de Bordo</Text>
                <Text style={styles.actionSubtitle}>
                  Veja todos os históricos de diários que você fez por aqui
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color={COLORS.gray700} />
            </Card>
          </Pressable>
        </View>

        {/* Diários mais recentes */}
        <View style={styles.contentPad}>
          <View style={styles.recentHeader}>
            <Text style={styles.sectionTitle}>Diários mais recentes</Text>
            <Pressable hitSlop={8} onPress={() => navigation.navigate('History')}>
              <Text style={styles.link}>Veja todas</Text>
            </Pressable>
          </View>

          {recentLogs.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Ionicons name="document-text-outline" size={20} color={COLORS.gray600} />
              <Text style={styles.emptyText}>Você ainda não escreveu nenhum diário.</Text>
            </Card>
          ) : (
            <FlatList
              data={recentLogs}
              keyExtractor={(it) => it.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
              renderItem={({ item }) => (
                <Card style={styles.logCard}>
                  <View style={styles.logLeftIcon}>
                    <Ionicons name="checkbox-outline" size={18} color={COLORS.gray900} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={styles.logTitle}>
                      {item.title || preview(item.content)}
                    </Text>
                    <Text style={styles.logSubtitle}>{fmtDate(item.createdAt)}</Text>
                  </View>
                </Card>
              )}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const MAX_W = 520;

const styles = StyleSheet.create({
  headerPad: { paddingHorizontal: 16, paddingTop: 16 },
  contentPad: { paddingHorizontal: 16 },

  headerRow: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  hello: { fontSize: 22, fontWeight: '800', color: COLORS.gray900 },
  subtitle: { marginTop: 2, color: COLORS.gray600 },

  sectionSmallTitle: {
    color: COLORS.gray700,
    marginTop: 18,
    marginBottom: 14,
    lineHeight: 18,
  },

  actionsWrap: {
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 14,
  },

  actionCard: {
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
  },
  actionBig: {
    width: '100%',
    maxWidth: MAX_W,
    minHeight: 100,
  },
  actionIcon: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  actionTitle: { fontSize: 20, fontWeight: '800', color: COLORS.gray900 },
  actionSubtitle: { color: COLORS.gray700, marginTop: 4, fontSize: 12 },

  recentHeader: {
    marginTop: 20,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.gray900 },
  link: { color: COLORS.gray700, textDecorationLine: 'underline', fontSize: 12 },

  logCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  logLeftIcon: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  logTitle: { fontWeight: '700', color: COLORS.gray900, marginBottom: 2, fontSize: 13 },
  logSubtitle: { color: COLORS.gray600, fontSize: 11 },

  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emptyText: { color: COLORS.gray600, fontSize: 12 },
});
