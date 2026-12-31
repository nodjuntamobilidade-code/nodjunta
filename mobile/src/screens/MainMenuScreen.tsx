import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';

import AppButton from '../components/AppButton';
import { colors } from '../theme/colors';

export type MenuPage =
  | 'home'
  | 'request'
  | 'driver'
  | 'gps'
  | 'history'
  | 'notifications'
  | 'profile'
  | 'active'
  | 'tripLocation';

type Props = {
  role: string;
  onNavigate: (page: MenuPage) => void;
  onLogout: () => void;
};

export default function MainMenuScreen({
  role,
  onNavigate,
  onLogout,
}: Props) {
  const isDriver = role === 'driver';
  const isAdmin = role === 'admin';
  const isPassenger = role === 'passenger';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.brand}>NÔDJUNTA</Text>
        <Text style={styles.subtitle}>
          MOBILIDADE
        </Text>
      </View>

      <Text style={styles.sectionTitle}>
        Menu principal
      </Text>

      {isPassenger && (
        <AppButton
          title="Pedir viagem"
          onPress={() => onNavigate('request')}
        />
      )}

      {(isPassenger || isDriver || isAdmin) && (
        <AppButton
          title="Viagens ativas"
          onPress={() => onNavigate('active')}
        />
      )}

      {isDriver && (
        <>
          <AppButton
            title="Área do motorista"
            onPress={() => onNavigate('driver')}
          />

          <AppButton
            title="Enviar localização GPS"
            onPress={() => onNavigate('gps')}
          />
        </>
      )}

      <AppButton
        title="Histórico de viagens"
        onPress={() => onNavigate('history')}
      />

      <AppButton
        title="Notificações"
        onPress={() => onNavigate('notifications')}
      />

      <AppButton
        title="Meu perfil"
        onPress={() => onNavigate('profile')}
      />

      <View style={styles.logout}>
        <AppButton
          title="Terminar sessão"
          onPress={onLogout}
          variant="secondary"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 24,
    paddingTop: 60,
    gap: 14,
  },
  header: {
    marginBottom: 24,
    backgroundColor: colors.chrome,
    borderRadius: 18,
    paddingVertical: 22,
    paddingHorizontal: 20,
    borderBottomWidth: 3,
    borderBottomColor: colors.primary,
  },
  brand: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 2,
    color: colors.white,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 5,
    color: colors.primary,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 10,
  },
  logout: {
    marginTop: 20,
  },
});
