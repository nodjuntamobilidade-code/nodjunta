import React, {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  View,
  Text,
  FlatList,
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
  onBack: () => void;
};

export default function PaymentHistoryScreen({
  token,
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

      const data = await getPaymentHistory(token);

      setPayments(data);
    } catch {
      setError(
        'Não foi possível carregar os pagamentos.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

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
      ) : error ? (
        <View style={styles.content}>
          <Text style={styles.error}>
            {error}
          </Text>

          <AppButton
            title="Tentar novamente"
            onPress={handleRefresh}
          />
        </View>
      ) : (
        <FlatList
          data={payments}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>
              Ainda não existem pagamentos registados.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text style={styles.route}>
                {item.origin} → {item.destination}
              </Text>

              <PaymentCard
                amount={Number(item.amount)}
                status={item.status}
                method={item.payment_method}
                reference={item.id}
                createdAt={item.created_at}
              />
            </View>
          )}
        />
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
    marginBottom: 16,
  },
  route: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  empty: {
    fontSize: 16,
    textAlign: 'center',
    color: colors.text,
    paddingVertical: 24,
  },
  error: {
    fontSize: 16,
    color: '#B91C1C',
    textAlign: 'center',
  },
});
