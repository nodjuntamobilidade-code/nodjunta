import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import AppButton from '../components/AppButton';
import { colors } from '../theme/colors';
import {
  getProfile,
  UserProfile,
} from '../services/profile';

type Props = {
  token: string;
  onBack: () => void;
  onLogout: () => void;
};

const roleLabels: Record<string, string> = {
  passenger: 'Passageiro',
  driver: 'Motorista',
  admin: 'Administrador',
};

export default function ProfileScreen({
  token,
  onBack,
  onLogout,
}: Props) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const result = await getProfile(token);
        if (active) setProfile(result);
      } catch {
        if (active) {
          setError('Não foi possível carregar o perfil.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Meu perfil</Text>

      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : profile ? (
        <View style={styles.card}>
          <Text style={styles.name}>
            {profile.full_name || 'Utilizador'}
          </Text>

          <Text style={styles.line}>
            Telefone: {profile.phone || 'Não registado'}
          </Text>

          <Text style={styles.line}>
            Tipo de conta: {roleLabels[profile.role] || profile.role}
          </Text>
        </View>
      ) : null}

      <AppButton
        title="Voltar"
        variant="secondary"
        onPress={onBack}
      />

      <AppButton
        title="Terminar sessão"
        variant="danger"
        onPress={onLogout}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  card: {
    padding: 20,
    borderRadius: 14,
    backgroundColor: colors.surface,
    marginBottom: 20,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.primaryText,
    marginBottom: 12,
  },
  line: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 8,
  },
  error: {
    color: colors.danger,
    marginBottom: 12,
  },
});
