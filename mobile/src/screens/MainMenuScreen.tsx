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
  | 'profile';

type Props = {
  role: 'passenger' | 'driver' | 'admin';
  onNavigate: (page: MenuPage) => void;
};

export default function MainMenuScreen({
  role,
  onNavigate,
}: Props) {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.brand}>NÔDJUNTA</Text>
      <Text style={styles.subtitle}>Mobilidade</Text>

      <Text style={styles.heading}>Menu principal</Text>

      {role === 'passenger' && (
        <AppButton
          title="Pedir viagem"
          onPress={() => onNavigate('request')}
        />
      )}

      {role === 'driver' && (
        <>
          <AppButton
            title="Pedidos de viagem"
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
        variant="secondary"
        onPress={() => onNavigate('history')}
      />

      <AppButton
        title="Notificações"
        variant="secondary"
        onPress={() => onNavigate('notifications')}
      />

      <AppButton
        title="Meu perfil"
        variant="secondary"
        onPress={() => onNavigate('profile')}
      />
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
    paddingTop: 48,
  },
  brand: {
    fontSize: 34,
    fontWeight: 'bold',
    color: colors.primary,
  },
  subtitle: {
    fontSize: 19,
    color: colors.textSecondary,
    marginBottom: 32,
  },
  heading: {
    fontSize: 23,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
});
