import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';

import AppButton from '../components/AppButton';
import BrandLogo from '../components/BrandLogo';
import { authService } from '../services/auth.service';
import { colors } from '../theme/colors';

type Props = {
  onBack: () => void;
};

export default function ForgotPasswordScreen({ onBack }: Props) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email.trim()) {
      Alert.alert('Atenção', 'Indica o email da tua conta.');
      return;
    }

    setLoading(true);

    try {
      const result = await authService.forgotPassword(
        email.trim().toLowerCase()
      );

      Alert.alert(
        'Instruções enviadas',
        result.message ??
          'Verifica o teu email para definires uma nova palavra-passe.',
        [{ text: 'OK', onPress: onBack }]
      );
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível enviar as instruções.'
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
        <BrandLogo width={190} />
      </View>

      <Text style={styles.title}>Recuperar palavra-passe</Text>

      <Text style={styles.hint}>
        Indica o email da tua conta. Vais receber uma ligação para definires
        uma nova palavra-passe.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <AppButton
        title="Enviar instruções"
        onPress={submit}
        loading={loading}
      />

      <AppButton
        title="Voltar"
        variant="secondary"
        disabled={loading}
        onPress={onBack}
      />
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
    alignItems: 'center',
    backgroundColor: colors.chrome,
    borderRadius: 18,
    paddingVertical: 20,
    marginBottom: 26,
    borderBottomWidth: 3,
    borderBottomColor: colors.primary,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
    color: colors.text,
  },
  hint: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    marginBottom: 18,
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
});
