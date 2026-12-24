import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';

import { APP_COLORS } from '../config/app';

type Props = {
  role: 'passenger' | 'driver';
  onRegister: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: 'passenger' | 'driver';
    license_number?: string;
  }) => Promise<void>;
  onBack: () => void;
};

export default function RegisterScreen({
  role,
  onRegister,
  onBack,
}: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [license, setLicense] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password
    ) {
      Alert.alert(
        'Atenção',
        'Preenche todos os campos obrigatórios.'
      );
      return;
    }

    if (role === 'driver' && !license.trim()) {
      Alert.alert(
        'Atenção',
        'O número da carta de condução é obrigatório.'
      );
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        'Atenção',
        'A palavra-passe deve ter pelo menos 6 caracteres.'
      );
      return;
    }

    try {
      setLoading(true);

      await onRegister({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        role,
        ...(role === 'driver'
          ? { license_number: license.trim() }
          : {}),
      });
    } catch (error) {
      Alert.alert(
        'Erro no registo',
        error instanceof Error
          ? error.message
          : 'Não foi possível criar a conta.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable onPress={onBack}>
        <Text style={styles.back}>← Voltar</Text>
      </Pressable>

      <Text style={styles.title}>Criar conta</Text>

      <Text style={styles.subtitle}>
        {role === 'driver'
          ? 'Registo de motorista'
          : 'Registo de passageiro'}
      </Text>

      <Text style={styles.label}>Nome completo</Text>
      <TextInput
        style={styles.input}
        placeholder="O teu nome"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        placeholder="exemplo@email.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Telefone</Text>
      <TextInput
        style={styles.input}
        placeholder="Número de telefone"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />

      {role === 'driver' && (
        <>
          <Text style={styles.label}>
            Número da carta de condução
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Número da carta"
            value={license}
            onChangeText={setLicense}
          />
        </>
      )}

      <Text style={styles.label}>Palavra-passe</Text>
      <TextInput
        style={styles.input}
        placeholder="Mínimo de 6 caracteres"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Pressable
        style={styles.button}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>
            Criar minha conta
          </Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: APP_COLORS.background,
  },
  content: {
    padding: 24,
    paddingBottom: 45,
  },
  back: {
    color: APP_COLORS.primary,
    fontSize: 16,
    marginBottom: 30,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: APP_COLORS.black,
  },
  subtitle: {
    fontSize: 16,
    color: APP_COLORS.gray,
    marginTop: 8,
    marginBottom: 30,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: APP_COLORS.black,
    marginBottom: 8,
  },
  input: {
    backgroundColor: APP_COLORS.white,
    borderWidth: 1,
    borderColor: '#DEE2E6',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 20,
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
