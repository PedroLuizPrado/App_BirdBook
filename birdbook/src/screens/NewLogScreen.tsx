// src/screens/NewLogScreen.tsx
import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  Image,
  StyleSheet,
  Pressable,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { doc, getDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import emailjs from '@emailjs/browser';

import { Card, COLORS } from '../components/UI';
import { createLog } from '../services/fire-helpers';
import { auth, db } from '../config/firebaseConfig';

const DRAFT_KEY = '@birdbook:newlog:draft';

// EmailJS
const EMAILJS_PUBLIC_KEY  = 'xvAGMjlPnoUAGnGm4';
const EMAILJS_SERVICE_ID  = 'service_wuwuftr';
const EMAILJS_TEMPLATE_ID = 'template_36z6iq9';

// máscara dd/mm/yyyy
function maskDateDDMMYYYY(input: string) {
  let v = input.replace(/\D/g, '').slice(0, 8);
  if (v.length >= 5) v = v.replace(/^(\d{2})(\d{2})(\d{1,4})$/, '$1/$2/$3');
  else if (v.length >= 3) v = v.replace(/^(\d{2})(\d{1,2})$/, '$1/$2');
  return v;
}

export default function NewLogScreen() {
  const u = auth.currentUser;

  const [date, setDate] = React.useState('');
  const [name, setName] = React.useState('');
  const [classroom, setClassroom] = React.useState('');
  const [content, setContent] = React.useState('');
  const [tutorEmail, setTutorEmail] = React.useState('');

  // toast simples
  const [toast, setToast] = React.useState<string | null>(null);
  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  }

  React.useEffect(() => {
    emailjs.init(EMAILJS_PUBLIC_KEY);
  }, []);

  // carrega perfil + rascunho
  useFocusEffect(
    React.useCallback(() => {
      let mounted = true;
      (async () => {
        try {
          if (u?.uid) {
            const snap = await getDoc(doc(db, 'users', u.uid));
            const profile = snap.exists() ? (snap.data() as any) : null;
            if (mounted && profile) {
              if (!name && (profile.name || u.displayName)) {
                setName(profile.name || u.displayName || '');
              }
              if (!classroom && profile.classroom) setClassroom(profile.classroom);
              if (profile.tutorEmail) setTutorEmail(profile.tutorEmail);
            }
          }
          const raw = await AsyncStorage.getItem(DRAFT_KEY);
          if (mounted && raw) {
            const draft = JSON.parse(raw);
            if (draft.date) setDate(draft.date);
            if (draft.name) setName(draft.name);
            if (draft.classroom) setClassroom(draft.classroom);
            if (draft.content) setContent(draft.content);
          }
        } catch {}
      })();
      return () => { mounted = false; };
    }, [u?.uid])
  );

  // salva rascunho local
  React.useEffect(() => {
    AsyncStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ date, name, classroom, content })
    ).catch(() => {});
  }, [date, name, classroom, content]);

  async function handleSave() {
    try {
      const id = await createLog(
        date ? `Diário ${date}` : 'Diário',
        `Nome: ${name}\nTurma: ${classroom}\n\n${content}`
      );
      await AsyncStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ date, name, classroom, content })
      );
      showToast('Diário salvo!');
    } catch {
      showToast('Erro ao salvar');
    }
  }

  async function handleSend() {
    if (!tutorEmail) {
      showToast('Cadastre o e-mail do tutor');
      return;
    }
    if (!u?.uid) {
      showToast('Não autenticado');
      return;
    }
    try {
      // Parâmetros que o template do EmailJS usa:
      const params = {
        // no template, use {{{date}}} e {{{message}}} para evitar escape
        date,
        title: `Diário de Bordo - ${date}`,
        name,
        classroom,
        message: content,
        to_email: tutorEmail,
      };

      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, params);

      // Registra no Firestore como ENVIADO (para o Histórico listar)
      await addDoc(collection(db, 'logs'), {
        userId: u.uid,
        title: params.title,
        content: `Nome: ${name}\nTurma: ${classroom}\n\n${content}`,
        sent: true,
        createdAt: serverTimestamp(),
        sentAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      showToast('Email enviado com sucesso!');
    } catch {
      showToast('Erro ao enviar');
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 28 }}>
        {/* topo verde */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Diário de Bordo</Text>
          <View style={styles.heroUnderline} />
        </View>

        {/* card branco com “vazamento” e inputs */}
        <Card style={styles.sheet}>
          <Image
            source={require('../../assets/TaskList.png')}
            style={styles.headerIcon}
            resizeMode="contain"
          />

          <TextInput
            placeholder="Data (dd/mm/aaaa)"
            placeholderTextColor={COLORS.gray500}
            value={date}
            onChangeText={(t) => setDate(maskDateDDMMYYYY(t))}
            keyboardType="number-pad"
            maxLength={10}
            style={styles.input}
          />
          <TextInput
            placeholder="Nome"
            placeholderTextColor={COLORS.gray500}
            value={name}
            onChangeText={setName}
            style={styles.input}
          />
          <TextInput
            placeholder="Turma:"
            placeholderTextColor={COLORS.gray500}
            value={classroom}
            onChangeText={setClassroom}
            style={styles.input}
          />
          <TextInput
            placeholder="Escreva seu diário aqui..."
            placeholderTextColor="rgba(255,255,255,0.85)"
            value={content}
            onChangeText={setContent}
            multiline
            style={styles.textarea}
          />

          <View style={{ marginTop: 12 }}>
            <Pressable style={styles.primaryBtn} onPress={handleSend}>
              <Text style={styles.primaryBtnText}>Enviar</Text>
            </Pressable>
            <Pressable style={[styles.primaryBtn, { marginTop: 12 }]} onPress={handleSave}>
              <Text style={styles.primaryBtnText}>Salvar</Text>
            </Pressable>
          </View>
        </Card>
      </ScrollView>

      {/* Toast */}
      {toast && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: COLORS.green,
    height: 140,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 14,
  },
  heroTitle: { color: COLORS.white, fontSize: 22, fontWeight: '800' },
  heroUnderline: {
    marginTop: 6,
    width: 32,
    height: 4,
    borderRadius: 999,
    backgroundColor: COLORS.white,
  },

  sheet: {
    marginTop: -24,
    marginHorizontal: 16,
    padding: 16,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 10,
  },

  headerIcon: {
    alignSelf: 'center',
    width: 54,
    height: 54,
    marginBottom: 8,
  },

  input: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E6E6E6',
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    marginTop: 10,
    color: COLORS.gray900,
  },

  textarea: {
    marginTop: 12,
    minHeight: 170,
    borderRadius: 12,
    backgroundColor: COLORS.green,
    paddingHorizontal: 12,
    paddingTop: 12,
    color: COLORS.white,
    textAlignVertical: 'top',
  },

  primaryBtn: {
    backgroundColor: COLORS.green,
    borderRadius: 12,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 16 },

  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: '#17a34a',
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  toastText: { color: 'white', fontWeight: '700' },
});
