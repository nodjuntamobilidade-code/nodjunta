import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';

import AppButton from '../components/AppButton';
import { APP_CONFIG } from '../config/app';
import { colors } from '../theme/colors';
import { Session } from '../services/session';

type Props = {
  onLogin: (session: Session) => void;
};

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function LoginScreen({ onLogin }: Props) {
  const [registering, setRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email.trim() || !password) {
      Alert.alert('Atenção', 'Preenche o email e a palavra-passe.');
      return;
    }

    if (registering && !name.trim()) {
      Alert.alert('Atenção', 'Preenche o teu nome.');
      return;
    }

    if (!API_URL) {
      Alert.alert('Erro', 'API não configurada.');
      return;
    }

    setLoading(true);

    try {
      const endpoint = registering ? 'register' : 'login';

      const response = await fetch(
        `${API_URL.replace(/\/$/, '')}/auth/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
            ...(registering ? { name: name.trim() } : {}),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Falha na autenticação.');
      }

      if (registering) {
        setRegistering(false);
        setPassword('');
        Alert.alert('Sucesso', 'Conta criada. Podes entrar.');
        return;
      }

      const accessToken =
        data.session?.access_token ?? data.access_token;

      const userId =
        data.user?.id ?? data.session?.user?.id;

      if (!accessToken || !userId) {
        throw new Error('Resposta de login inválida.');
      }

      onLogin({ accessToken, userId });
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível entrar.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.container}
    >
      <View style={styles.banner}>
        <Text style={styles.brand}>NÔDJUNTA</Text>
        <Text style={styles.subtitle}>MOBILIDADE</Text>
        <Text style={styles.slogan}>{APP_CONFIG.slogan}</Text>
      </View>

      <Text style={styles.title}>
        {registering ? 'Criar conta' : 'Entrar'}
      </Text>

      {registering && (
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
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Palavra-passe"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
      />

      <AppButton
        title={registering ? 'Criar conta' : 'Entrar'}
        onPress={submit}
        loading={loading}
      />

      <AppButton
        title={
          registering
            ? 'Já tenho conta'
            : 'Criar nova conta'
        }
        variant="secondary"
        disabled={loading}
        onPress={() => setRegistering(!registering)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
  banner: {
    backgroundColor: colors.chrome,
    borderRadius: 18,
    paddingVertical: 24,
    paddingHorizontal: 20,
    marginBottom: 28,
    borderBottomWidth: 3,
    borderBottomColor: colors.primary,
  },
  brand: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 2,
    color: colors.white,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 5,
    color: colors.primary,
    textAlign: 'center',
  },
  slogan: {
    marginTop: 12,
    fontSize: 13,
    fontStyle: 'italic',
    color: colors.chromeMuted,
    textAlign: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: colors.white,
  },
});
