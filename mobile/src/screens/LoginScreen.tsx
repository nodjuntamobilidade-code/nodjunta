import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';

import AppButton from '../components/AppButton';
import { APP_CONFIG } from '../config/app';
import { colors } from '../theme/colors';
import { authService } from '../services/auth.service';
import { Session } from '../services/session';

type Props = {
  onLogin: (session: Session) => void;
  onForgotPassword: () => void;
};

type Role = 'passenger' | 'driver';

export default function LoginScreen({ onLogin, onForgotPassword }: Props) {
  const [registering, setRegistering] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Role>('passenger');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email.trim() || !password) {
      Alert.alert('Atenção', 'Preenche o email e a palavra-passe.');
      return;
    }

    if (registering && (!name.trim() || !phone.trim())) {
      Alert.alert('Atenção', 'Preenche o teu nome e o número de telefone.');
      return;
    }

    setLoading(true);

    try {
      if (registering) {
        await authService.register({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          password,
          role,
        });

        setRegistering(false);
        setPassword('');

        Alert.alert('Sucesso', 'Conta criada. Podes entrar.');
        return;
      }

      const data = await authService.login(
        email.trim().toLowerCase(),
        password
      );

      const accessToken = data.session?.access_token;
      const userId = data.user?.id ?? data.session?.user?.id;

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
        <>
          <TextInput
            style={styles.input}
            placeholder="Nome completo"
            value={name}
            onChangeText={setName}
          />

          <TextInput
            style={styles.input}
            placeholder="Telefone (ex.: +245 955 000 000)"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <View style={styles.roles}>
            <TouchableOpacity
              style={[
                styles.role,
                role === 'passenger' && styles.roleActive,
              ]}
              onPress={() => setRole('passenger')}
            >
              <Text
                style={[
                  styles.roleText,
                  role === 'passenger' && styles.roleTextActive,
                ]}
              >
                Passageiro
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.role,
                role === 'driver' && styles.roleActive,
              ]}
              onPress={() => setRole('driver')}
            >
              <Text
                style={[
                  styles.roleText,
                  role === 'driver' && styles.roleTextActive,
                ]}
              >
                Motorista
              </Text>
            </TouchableOpacity>
          </View>
        </>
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
        title={registering ? 'Já tenho conta' : 'Criar nova conta'}
        variant="secondary"
        disabled={loading}
        onPress={() => setRegistering(!registering)}
      />

      {!registering && (
        <TouchableOpacity
          style={styles.forgot}
          disabled={loading}
          onPress={onForgotPassword}
        >
          <Text style={styles.forgotText}>
            Esqueci-me da palavra-passe
          </Text>
        </TouchableOpacity>
      )}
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
  roles: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  role: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  roleActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  roleText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  roleTextActive: {
    color: colors.primaryText,
  },
  forgot: {
    marginTop: 14,
    alignItems: 'center',
  },
  forgotText: {
    color: colors.primaryText,
    fontSize: 14,
    fontWeight: '600',
  },
});
