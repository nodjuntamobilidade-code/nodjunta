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
  getTripPayment,
  Payment,
} from '../services/payments';

type Props = {
  token: string;
  tripId: string;
  onBack: () => void;
};

const statusLabels: Record<string, string> = {
  pending: 'Pendente',
  paid: 'Pago',
  failed: 'Falhou',
  refunded: 'Reembolsado',
};

export default function PaymentScreen({
  token,
  tripId,
  onBack,
}: Props) {
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadPayment() {
    setLoading(true);
    setError('');

    try {
      const result = await getTripPayment(token, tripId);
      setPayment(result);
    } catch {
      setError('Não foi possível consultar o pagamento.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPayment();
  }, [token, tripId]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pagamento da viagem</Text>

      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : payment ? (
        <View style={styles.card}>
          <Text style={styles.amount}>
            {payment.amount} FCFA
          </Text>

          <Text style={styles.line}>
            Método: {payment.method}
          </Text>

          <Text style={styles.line}>
            Estado: {statusLabels[payment.status] ?? payment.status}
          </Text>
        </View>
      ) : (
        <Text>Não existe pagamento registado para esta viagem.</Text>
      )}

      <AppButton
        title="Atualizar"
        variant="secondary"
        onPress={loadPayment}
        loading={loading}
      />

      <AppButton
        title="Voltar"
        onPress={onBack}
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
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 20,
  },
  card: {
    padding: 20,
    backgroundColor: colors.surface,
    borderRadius: 14,
    marginBottom: 20,
  },
  amount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 12,
  },
  line: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 6,
  },
  error: {
    color: colors.danger,
    marginBottom: 16,
  },
});
