import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';

import { APP_COLORS, APP_CONFIG } from '../config/app';

type Props = {
  onPassenger: () => void;
  onDriver: () => void;
};

export default function WelcomeScreen({
  onPassenger,
  onDriver,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>NÔDJUNTA</Text>

        <Text style={styles.subtitle}>
          MOBILIDADE
        </Text>

        <Text style={styles.title}>
          Bem-vindo!
        </Text>

        <Text style={styles.description}>
          {APP_CONFIG.slogan}
          {'\n'}
          Viaja com facilidade e segurança.
        </Text>

        <Pressable
          style={styles.passengerButton}
          onPress={onPassenger}
        >
          <Text style={styles.buttonText}>
            Sou passageiro
          </Text>
        </Pressable>

        <Pressable
          style={styles.driverButton}
          onPress={onDriver}
        >
          <Text style={styles.driverButtonText}>
            Sou motorista
          </Text>
        </Pressable>
      </View>

      <Text style={styles.footer}>
        {APP_CONFIG.name} · Versão {APP_CONFIG.version}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: APP_COLORS.background,
    justifyContent: 'space-between',
    padding: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    fontSize: 36,
    fontWeight: '900',
    color: APP_COLORS.primary,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '700',
    color: APP_COLORS.secondary,
    letterSpacing: 5,
    marginTop: 4,
    marginBottom: 55,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: APP_COLORS.black,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: APP_COLORS.gray,
    textAlign: 'center',
    lineHeight: 25,
    marginBottom: 40,
  },
  passengerButton: {
    width: '100%',
    backgroundColor: APP_COLORS.primary,
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 14,
  },
  driverButton: {
    width: '100%',
    backgroundColor: APP_COLORS.white,
    borderWidth: 2,
    borderColor: APP_COLORS.primary,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: APP_COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  driverButtonText: {
    color: APP_COLORS.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    textAlign: 'center',
    color: APP_COLORS.gray,
    fontSize: 11,
    paddingBottom: 8,
  },
});
