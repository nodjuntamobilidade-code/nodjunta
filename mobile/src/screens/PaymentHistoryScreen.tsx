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
  RefreshControl,
  StyleSheet,
} from 'react-native';

import ScreenHeader from '../components/ScreenHeader';
import AppButton from '../components/AppButton';
import PaymentCard from '../components/PaymentCard';

import {
  getPaymentHistory,
  PaymentHistoryItem,
} from '../services/paymentHistory';

import { colors } from '../theme/colors';

type Props = {
  token: string;
  passengerId: string;
  onBack: () => void;
};

export default function PaymentHistoryScreen({
  token,
  passengerId,
  onBack,
}: Props) {
  const [payments, setPayments] =
    useState<PaymentHistoryItem[]>([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    try {
      setError('');

      const data = await getPaymentHistory(
        token,
        passengerId
      );

      setPayments(data);
    } catch {
      setError(
        'Não foi possível carregar o histórico de pagamentos.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, passengerId]);

  useEffect(() => {
    setLoading(true);
    loadHistory();
  }, [loadHistory]);

  function handleRefresh() {
    setRefreshing(true);
    loadHistory();
  }

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Histórico de pagamentos"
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
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          }
        >
          {error ? (
            <Text style={styles.error}>
              {error}
            </Text>
          ) : payments.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.text}>
                Ainda não existem pagamentos
                registados.
              </Text>
            </View>
          ) : (
            payments.map(item => (
              <View
                key={item.tripId}
                style={styles.item}
              >
                <Text style={styles.route}>
                  {item.origin} → {item.destination}
                </Text>

                <PaymentCard
                  amount={item.amount}
                  status={item.status}
                  method={item.method}
                  reference={item.reference}
                  createdAt={item.created_at}
                />
              </View>
            ))
          )}

          <AppButton
            title="Atualizar histórico"
            onPress={handleRefresh}
            variant="secondary"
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
  item: {
    gap: 10,
  },
  route: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  empty: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  text: {
    fontSize: 16,
    textAlign: 'center',
    color: colors.text,
  },
  error: {
    fontSize: 15,
    color: '#B91C1C',
    textAlign: 'center',
  },
});
