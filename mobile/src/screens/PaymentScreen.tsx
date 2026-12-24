import React, {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import ScreenHeader from '../components/ScreenHeader';
import AppButton from '../components/AppButton';
import PaymentCard from '../components/PaymentCard';

import {
  getTripPayment,
} from '../services/payments';

import { colors } from '../theme/colors';

type Props = {
  token: string;
  tripId: string;
  onBack: () => void;
};

type PaymentData = {
  amount: number;
  status: string;
  method?: string | null;
  reference?: string | null;
  created_at?: string | null;
};

export default function PaymentScreen({
  token,
  tripId,
  onBack,
}: Props) {
  const [payment, setPayment] =
    useState<PaymentData | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const loadPayment = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      setPayment(null);

      const data = await getTripPayment(
        token,
        tripId
      );

      setPayment(data);
    } catch {
      setError(
        'Não foi possível consultar o pagamento.'
      );
    } finally {
      setLoading(false);
    }
  }, [token, tripId]);

  useEffect(() => {
    loadPayment();
  }, [loadPayment]);

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Pagamento da viagem"
        onBack={onBack}
      />

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
        >
          {error ? (
            <Text style={styles.error}>
              {error}
            </Text>
          ) : payment ? (
            <PaymentCard
              amount={payment.amount}
              status={payment.status}
              method={payment.method}
              reference={payment.reference}
              createdAt={payment.created_at}
            />
          ) : (
            <View style={styles.empty}>
              <Text style={styles.text}>
                Ainda não existe um pagamento
                registado para esta viagem.
              </Text>
            </View>
          )}

          <AppButton
            title="Atualizar pagamento"
            onPress={loadPayment}
            variant="secondary"
          />

          <AppButton
            title="Voltar aos detalhes"
            onPress={onBack}
          />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    gap: 16,
  },
  empty: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
  },
  text: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
  },
  error: {
    fontSize: 16,
    color: '#B91C1C',
    textAlign: 'center',
  },
});
