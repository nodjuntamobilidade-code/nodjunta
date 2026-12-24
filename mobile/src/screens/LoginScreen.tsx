import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { APP_COLORS } from '../config/app';

type Props = {
  role: 'passenger' | 'driver';
  onLogin: (email: string, password: string) => Promise<void>;
  onBack: () => void;
};

export default function LoginScreen({
  role,
  onLogin,
  onBack,
}: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert(
        'Atenção',
        'Preenche o email e a palavra-passe.'
      );
      return;
    }

    try {
      setLoading(true);
      await onLogin(email.trim(), password);
    } catch (error) {
      Alert.alert(
        'Erro no acesso',
        error instanceof Error
          ? error.message
          : 'Não foi possível entrar.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Pressable onPress={onBack}>
        <Text style={styles.back}>← Voltar</Text>
      </Pressable>

      <Text style={styles.title}>Entrar</Text>

      <Text style={styles.subtitle}>
        {role === 'driver'
          ? 'Acesso do motorista'
          : 'Acesso do passageiro'}
      </Text>

      <Text style={styles.label}>Email</Text>

      <TextInput
        style={styles.input}
        placeholder="O teu email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Palavra-passe</Text>

      <TextInput
        style={styles.input}
        placeholder="A tua palavra-passe"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Pressable
        style={styles.button}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Entrar</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: APP_COLORS.background,
    padding: 24,
    justifyContent: 'center',
  },
  back: {
    color: APP_COLORS.primary,
    fontSize: 16,
    marginBottom: 35,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: APP_COLORS.black,
  },
  subtitle: {
    fontSize: 16,
    color: APP_COLORS.gray,
    marginTop: 8,
    marginBottom: 35,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
    color: APP_COLORS.black,
  },
  input: {
    backgroundColor: APP_COLORS.white,
    borderWidth: 1,
    borderColor: '#DEE2E6',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 22,
  },
  button: {
    backgroundColor: APP_COLORS.primary,
    padding: 17,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: APP_COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
