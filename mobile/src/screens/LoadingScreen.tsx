import React from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import BrandLogo from '../components/BrandLogo';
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
        <BrandLogo width={250} style={styles.logo} />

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
  logo: {
    marginBottom: 26,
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
