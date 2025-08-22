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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

const GREEN = '#2E7D32';
const WHITE = '#FFFFFF';
const PLACEHOLDER = 'rgba(255,255,255,0.85)';
const TEXT_MUTED = 'rgba(0,0,0,0.35)';

export default function LoginScreen() {
  const navigation = useNavigation<any>();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');

  function handleLogin() {
    // TODO: substitua pela sua lógica de login (Firebase Auth)
    Alert.alert('Login', 'Chame aqui sua função de autenticação :)');
  }

  function handleForgot() {
    Alert.alert('Recuperar senha', 'Chame aqui sua função de reset de senha.');
  }

  function goToCadastro() {
    navigation.navigate('SignUp'); // <- SignUpScreen
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" bounces={false}>
        <Image source={require('../../assets/bird-logo.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.welcome}>Bem vindo de volta!</Text>

        <View style={styles.card}>
          <TextInput
            placeholder="Insira seu e-mail"
            placeholderTextColor={PLACEHOLDER}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
          />
          <TextInput
            placeholder="Insira sua senha"
            placeholderTextColor={PLACEHOLDER}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={styles.input}
          />

        <TouchableOpacity onPress={handleForgot} style={styles.forgotWrap}>
            <Text style={styles.forgot}>Esqueceu a senha?</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleLogin} style={styles.button}>
            <Text style={styles.buttonText}>Login</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={goToCadastro} style={styles.bottomLinkWrap}>
            <Text style={styles.bottomText}>
              Ainda não tem uma conta? <Text style={styles.bottomTextStrong}>Faça cadastro</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: GREEN },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 80,
    paddingBottom: 40,
    alignItems: 'center',
    backgroundColor: GREEN,
  },
  logo: { width: 220, height: 180, marginBottom: 14 },
  welcome: {
    color: WHITE,
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 20,
    textAlign: 'center',
  },
  card: {
    width: '94%',
    maxWidth: 520,
    backgroundColor: WHITE,
    borderRadius: 26,
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 26,
    alignSelf: 'center',
  },
  input: {
    backgroundColor: GREEN,
    color: WHITE,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 14,
    fontSize: 16,
  },
  button: {
    backgroundColor: GREEN,
    borderRadius: 12,
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 6,
  },
  buttonText: { color: WHITE, fontWeight: '700', fontSize: 16 },
  forgotWrap: { alignSelf: 'flex-end', marginTop: 4, marginBottom: 12 },
  forgot: { color: TEXT_MUTED, fontSize: 12 },
  bottomLinkWrap: { alignItems: 'center', marginTop: 14 },
  bottomText: { color: '#1e5d2b', fontSize: 12 },
  bottomTextStrong: { fontWeight: '800', textDecorationLine: 'underline', color: '#1e5d2b' },
});
