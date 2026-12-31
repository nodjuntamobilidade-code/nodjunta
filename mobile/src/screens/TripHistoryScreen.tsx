import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import {
  getTripHistory,
  HistoryTrip,
} from '../services/tripHistory';

import { colors } from '../theme/colors';

type Props = {
  token: string;
  onBack: () => void;
};

export default function TripHistoryScreen({
  token,
  onBack,
}: Props) {
  const [trips, setTrips] = useState<HistoryTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadHistory() {
    setLoading(true);
    setError('');

    try {
      setTrips(await getTripHistory(token));
    } catch {
      setError('Não foi possível carregar o histórico.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, [token]);

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>← Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Histórico de viagens</Text>

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <FlatList
          data={trips}
          keyExtractor={item => item.id}
          refreshing={loading}
          onRefresh={loadHistory}
          ListEmptyComponent={
            <Text>Não existem viagens no histórico.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.route}>
                {item.origin} → {item.destination}
              </Text>

              <Text style={styles.status}>
                {item.status === 'completed'
                  ? 'Concluída'
                  : 'Cancelada'}
              </Text>

              <Text>
                Preço: {item.price ?? '—'} FCFA
              </Text>

              <Text style={styles.date}>
                {new Date(item.created_at).toLocaleDateString()}
              </Text>
            </View>
          )}
        />
      )}

      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  back: {
    color: colors.primaryText,
    fontSize: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  card: {
    padding: 16,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    marginBottom: 12,
  },
  route: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  status: {
    color: colors.primaryText,
    fontWeight: '600',
    marginBottom: 6,
  },
  date: {
    color: '#666666',
    marginTop: 8,
  },
  error: {
    color: '#B91C1C',
  },
});
