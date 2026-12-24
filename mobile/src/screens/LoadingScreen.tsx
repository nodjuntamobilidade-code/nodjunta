import React from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { colors } from '../theme/colors';

export default function LoadingScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.brand}>NÔDJUNTA</Text>
      <Text style={styles.subtitle}>MOBILIDADE</Text>

      <ActivityIndicator
        size="large"
        color={colors.primary}
        style={styles.loader}
      />

      <Text style={styles.message}>
        A carregar aplicação...
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  brand: {
    fontSize: 38,
    fontWeight: 'bold',
    color: colors.primary,
  },
  subtitle: {
    fontSize: 17,
    letterSpacing: 4,
    color: colors.textSecondary,
  },
  loader: {
    marginTop: 30,
  },
  message: {
    marginTop: 12,
    color: colors.textSecondary,
  },
});
