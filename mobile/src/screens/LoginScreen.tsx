
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

type Props = {
  onLoginSuccess: (token: string, userId: string) => void;
};

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function LoginScreen({
  onLoginSuccess,
}: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [registerMode, setRegisterMode] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!email.trim() || !password) {
      Alert.alert('Atenção', 'Preenche email e palavra-passe.');
      return;
    }

    if (registerMode && !name.trim()) {
      Alert.alert('Atenção', 'Introduz o teu nome.');
      return;
    }

    if (!API_URL) {
      Alert.alert('Erro', 'URL da API não configurada.');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/auth/${registerMode ? 'register' : 'login'}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(
            registerMode
              ? { name: name.trim(), email: email.trim(), password }
              : { email: email.trim(), password }
          ),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro de autenticação.');
      }

      if (registerMode) {
        Alert.alert(
          'Conta criada',
          'Agora podes entrar com os teus dados.'
        );
        setRegisterMode(false);
        return;
      }

      if (!result.session?.access_token || !result.user?.id) {
        throw new Error('Resposta de autenticação inválida.');
      }

      onLoginSuccess(
        result.session.access_token,
        result.user.id
      );
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível continuar.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>NÔDJUNTA</Text>
      <Text style={styles.subtitle}>MOBILIDADE</Text>

      <Text style={styles.title}>
        {registerMode ? 'Criar conta' : 'Bem-vindo'}
      </Text>

      {registerMode && (
        <TextInput
          style={styles.input}
          placeholder="Nome completo"
          value={name}
          onChangeText={setName}
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Palavra-passe"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>
            {registerMode ? 'Registar' : 'Entrar'}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => setRegisterMode(!registerMode)}
      >
        <Text style={styles.switchText}>
          {registerMode
            ? 'Já tens conta? Entrar'
            : 'Ainda não tens conta? Criar conta'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#F5F7FA',
    padding: 25,
  },
  logo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#087A45',
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 40,
    color: '#555',
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 25,
  },
  input: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#DDD',
  },
  button: {
    backgroundColor: '#087A45',
    padding: 17,
    borderRadius: 10,
    marginTop: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  switchText: {
    color: '#087A45',
    textAlign: 'center',
    marginTop: 25,
  },
});
