// src/screens/SignUpScreen.tsx
import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Dimensions,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { auth, db } from '../config/firebaseConfig';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

const { height: WIN_H } = Dimensions.get('window');

const GREEN = '#2E7D32';
const WHITE = '#FFFFFF';
const BORDER = '#E6E6E6';
const TEXT_MUTED = '#9AA0A6';

const HEADER_HEIGHT = 160; // faixa verde
const CURVE = 60;          // raio grande do canto superior esquerdo

export default function SignUpScreen() {
  const navigation = useNavigation<any>();

  const [name, setName] = React.useState('');
  const [turma, setTurma] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [tutorEmail, setTutorEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const validEmail = (v: string) => /\S+@\S+\.\S+/.test(v);

  async function handleSignUp() {
    if (!name.trim() || !email.trim() || !password) {
      return Alert.alert('Atenção', 'Preencha Nome, E-mail e Senha.');
    }
    if (!validEmail(email)) return Alert.alert('Atenção', 'E-mail inválido.');
    if (tutorEmail && !validEmail(tutorEmail)) {
      return Alert.alert('Atenção', 'E-mail do tutor/instrutor inválido.');
    }
    if (password.length < 6) {
      return Alert.alert('Atenção', 'A senha deve ter pelo menos 6 caracteres.');
    }

    try {
      setLoading(true);

      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: name.trim() });

      await setDoc(doc(db, 'users', cred.user.uid), {
        name: name.trim(),
        turma: turma.trim(),
        email: email.trim(),
        tutorEmail: tutorEmail.trim() || null,
        createdAt: serverTimestamp(),
      });

      Alert.alert('Sucesso', 'Cadastro realizado com sucesso!');
      // onAuthStateChanged no RootNavigator cuida do resto
    } catch (e: any) {
      Alert.alert('Erro ao cadastrar', e?.message || String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        {/* HEADER VERDE */}
        <View style={styles.header}>
          <Image source={require('../../assets/bird-logo.png')} style={styles.logo} resizeMode="contain" />
        </View>

        {/* WRAPPER (corta qualquer “vazamento”) */}
        <View style={styles.shapeWrapper}>
          {/* “Máscara” branca que esculpe a curva do topo ESQUERDO */}
          <View style={styles.curveMask} />

          {/* FOLHA BRANCA que ocupa até o fim da tela */}
          <View style={styles.sheet}>
            <View style={styles.sheetInner}>
              {/* TOPO */}
              <View style={styles.topArea}>
                <Text style={styles.title}>Cadastro novo Usuário</Text>

                <View style={styles.fields}>
                  <TextInput
                    placeholder="Nome"
                    value={name}
                    onChangeText={setName}
                    style={styles.input}
                    placeholderTextColor={TEXT_MUTED}
                  />
                  <TextInput
                    placeholder="Turma:"
                    value={turma}
                    onChangeText={setTurma}
                    style={styles.input}
                    placeholderTextColor={TEXT_MUTED}
                  />
                  <TextInput
                    placeholder="email"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                    style={styles.input}
                    placeholderTextColor={TEXT_MUTED}
                  />
                  <TextInput
                    placeholder="email tutor"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={tutorEmail}
                    onChangeText={setTutorEmail}
                    style={styles.input}
                    placeholderTextColor={TEXT_MUTED}
                  />
                  <TextInput
                    placeholder="Senha"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                    style={styles.input}
                    placeholderTextColor={TEXT_MUTED}
                  />
                </View>
              </View>

              {/* RODAPÉ (colado embaixo) */}
              <View style={styles.footerArea}>
                <TouchableOpacity onPress={handleSignUp} style={styles.button} disabled={loading}>
                  {loading ? <ActivityIndicator color={WHITE} /> : <Text style={styles.buttonText}>Cadastrar</Text>}
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.loginWrap}>
                  <Text style={styles.bottom}>
                    Já tem uma conta? <Text style={styles.bottomLink}>Faça login</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/** A “folha” precisa preencher a tela:
 *  minHeight = altura janela - header + pequena sobreposição
 */
const SHEET_MIN_H = WIN_H - HEADER_HEIGHT + (CURVE - 2);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: WHITE },

  scroll: {
    flexGrow: 1,
    paddingBottom: 0,
  },

  header: {
    backgroundColor: GREEN,
    height: HEADER_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: 180, height: 120 },

  shapeWrapper: {
    position: 'relative',
    backgroundColor: GREEN, // mantém verde por trás
    overflow: 'hidden',     // <-- corta qualquer parte branca que “saia”
  },

  // Máscara branca que “morde” o header e cria a curva
  curveMask: {
    position: 'absolute',
    left: -2,                 // <-- puxa 2px para dentro (elimina sobra branca)
    top: -CURVE - 1,          // <-- sobrepõe 1px a mais (zera buraquinho)
    width: CURVE * 2 + 4,     // +4 dá margem de segurança nas bordas
    height: CURVE * 2 + 2,
    backgroundColor: WHITE,
    borderTopLeftRadius: CURVE * 2,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomLeftRadius: 0,
    ...Platform.select({ web: { boxShadow: '0 0 0 rgba(0,0,0,0)' as any } }),
  },

  // “Folha” branca
  sheet: {
    backgroundColor: WHITE,
    marginTop: -CURVE + 2,       // cola perfeitamente na faixa verde
    borderTopLeftRadius: CURVE,  // grande como no mock
    borderTopRightRadius: 0,     // topo direito reto
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 0,            // <-- sem sobra no fim
    minHeight: SHEET_MIN_H,      // <-- ocupa a tela inteira (adeus barra branca)
  },

  // empurra o rodapé para baixo
  sheetInner: {
    flexGrow: 1,
    minHeight: '100%',
    justifyContent: 'space-between',
  },

  topArea: {
    paddingTop: 4,
  },

  title: {
    color: GREEN,
    fontWeight: '800',
    fontSize: 16,
    textAlign: 'center',
  },

  fields: {
    marginTop: 14, // desce os inputs (como na seta preta)
  },

  input: {
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 8,
    height: 44,
    paddingHorizontal: 12,
    fontSize: 15,
    marginBottom: 12,
  },

  footerArea: {
    paddingTop: 12,
    paddingBottom: 12, // dá um respiro mas continua colado no fim
  },

  button: {
    backgroundColor: GREEN,
    borderRadius: 8,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    width: '70%',  // largura como no seu desenho (seta verde)
  },
  buttonText: { color: WHITE, fontWeight: '700', fontSize: 16 },

  loginWrap: {
    alignItems: 'center',
    marginTop: 8,  // link logo abaixo do botão (seta laranja)
  },
  bottom: { color: TEXT_MUTED, fontSize: 12 },
  bottomLink: { color: GREEN, fontWeight: '800' },
});
