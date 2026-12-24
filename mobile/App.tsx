import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
} from 'react-native';

import WelcomeScreen from './src/screens/WelcomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';

import { authService } from './src/services/auth.service';
import type { AuthSession, UserRole } from './src/types/user';
import { APP_COLORS } from './src/config/app';

type Screen = 'welcome' | 'login' | 'register';

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [role, setRole] = useState<'passenger' | 'driver'>('passenger');
  const [session, setSession] = useState<AuthSession | null>(null);

  function selectRole(selectedRole: 'passenger' | 'driver') {
    setRole(selectedRole);
    setScreen('login');
  }

  async function handleLogin(
    email: string,
    password: string
  ) {
    const response = await authService.login(email, password);

    if (!response.success || !response.session) {
      throw new Error(
        response.message || 'Não foi possível iniciar sessão.'
      );
    }

    const userRole = response.user?.user_metadata?.role;

    if (userRole !== role) {
      throw new Error(
        'Esta conta não corresponde ao tipo de utilizador selecionado.'
      );
    }

    setSession(response.session);

    Alert.alert(
      'Bem-vindo!',
      'Sessão iniciada com sucesso.'
    );
  }

  async function handleRegister(data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: 'passenger' | 'driver';
    license_number?: string;
  }) {
    const response = await authService.register(data);

    if (!response.success) {
      throw new Error(
        response.message || 'Não foi possível criar a conta.'
      );
    }

    if (response.session) {
      setSession(response.session);

      Alert.alert(
        'Conta criada',
        'A tua conta foi criada com sucesso.'
      );
    } else {
      Alert.alert(
        'Confirma o teu email',
        response.message ||
          'Verifica o teu email para confirmar o registo.'
      );

      setScreen('login');
    }
  }

  if (session) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>
          NÔDJUNTA MOBILIDADE
        </Text>

        <Text style={styles.message}>
          Sessão iniciada com sucesso.
        </Text>

        <Text style={styles.info}>
          O próximo passo será construir o painel do passageiro
          e o painel do motorista.
        </Text>
      </View>
    );
  }

  if (screen === 'login') {
    return (
      <View style={styles.container}>
        <LoginScreen
          role={role}
          onLogin={handleLogin}
          onBack={() => setScreen('welcome')}
        />

        <Text
          style={styles.link}
          onPress={() => setScreen('register')}
        >
          Ainda não tens conta? Criar conta
        </Text>
      </View>
    );
  }

  if (screen === 'register') {
    return (
      <RegisterScreen
        role={role}
        onRegister={handleRegister}
        onBack={() => setScreen('login')}
      />
    );
  }

  return (
    <WelcomeScreen
      onPassenger={() => selectRole('passenger')}
      onDriver={() => selectRole('driver')}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: APP_COLORS.background,
  },
  title: {
    fontSize: 25,
    fontWeight: '800',
    color: APP_COLORS.primary,
    textAlign: 'center',
    marginTop: 100,
  },
  message: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 25,
  },
  info: {
    fontSize: 15,
    color: APP_COLORS.gray,
    textAlign: 'center',
    margin: 25,
  },
  link: {
    color: APP_COLORS.primary,
    textAlign: 'center',
    fontWeight: '700',
    padding: 18,
  },
});
