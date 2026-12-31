import React from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { APP_CONFIG } from '../config/app';
import { colors } from '../theme/colors';

/**
 * Ecrã de abertura do NÔDJUNTA MOBILIDADE.
 * Preto de fundo, emblema dourado e o slogan da marca.
 */
export default function LoadingScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.brandBlock}>
        <View style={styles.mark}>
          <Text style={styles.markLetter}>N</Text>
        </View>

        <Text style={styles.brand}>NÔDJUNTA</Text>
        <Text style={styles.subtitle}>MOBILIDADE</Text>
        <Text style={styles.slogan}>{APP_CONFIG.slogan}</Text>
      </View>

      <View style={styles.footer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.message}>A carregar aplicação...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.chrome,
    paddingHorizontal: 32,
  },
  brandBlock: {
    alignItems: 'center',
  },
  mark: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 3,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 26,
  },
  markLetter: {
    fontSize: 46,
    fontWeight: '800',
    color: colors.primary,
  },
  brand: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: 2,
    color: colors.white,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 6,
    color: colors.primary,
  },
  slogan: {
    marginTop: 18,
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    color: colors.chromeMuted,
  },
  footer: {
    position: 'absolute',
    bottom: 56,
    alignItems: 'center',
  },
  message: {
    marginTop: 14,
    fontSize: 13,
    color: colors.chromeMuted,
  },
});
