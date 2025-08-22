import React from 'react';
import { SafeAreaView, ScrollView, View, Text, Alert } from 'react-native';
import Avatar from '../components/Avatar';
import { auth } from '../config/firebaseConfig';
import { COLORS, LabeledInput, PrimaryButton, Card } from '../components/UI';
import { saveUserProfile } from '../services/fire-helpers';

export default function ProfileScreen() {
  const u = auth.currentUser;
  const defaultName = u?.displayName || u?.email || 'Usuário';

  const [name, setName] = React.useState(defaultName || '');
  const [classroom, setClassroom] = React.useState('');
  const [email, setEmail] = React.useState(u?.email || '');
  const [supervisorEmail, setSupervisorEmail] = React.useState('');

  async function handleSaveProfile() {
    try {
      await saveUserProfile({ name, classroom, email });
      Alert.alert('Pronto', 'Perfil salvo');
    } catch (e:any) {
      Alert.alert('Erro', e.message || String(e));
    }
  }

  return (
    <SafeAreaView style={{ flex:1 }}>
      <ScrollView contentContainerStyle={{ padding:16 }}>
        <View style={{ backgroundColor: COLORS.green, height:120, borderRadius:20, justifyContent:'flex-end', paddingBottom:18, paddingHorizontal:16, flexDirection:'row', alignItems:'flex-end' }}>
          <Avatar name={defaultName} size={64} style={{ marginRight:12, marginBottom:6 }} />
          <Text style={{ color: COLORS.white, fontSize:22, fontWeight:'800' }}>{defaultName}</Text>
        </View>

        <Card style={{ padding:16, marginTop:-36, borderTopLeftRadius:32, borderTopRightRadius:8 }}>
          <LabeledInput placeholder="Nome" value={name} onChangeText={setName} />
          <LabeledInput placeholder="Turma" value={classroom} onChangeText={setClassroom} />
          <LabeledInput placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
          <LabeledInput placeholder="Email do Instrutor (opcional)" value={supervisorEmail} onChangeText={setSupervisorEmail} keyboardType="email-address" />
          <PrimaryButton title="Salvar mudanças" onPress={handleSaveProfile} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
