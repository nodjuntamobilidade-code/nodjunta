
import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import { getMyTrips, Trip } from '../services/trips';

type Props = {
  token: string;
  passengerId: string;
  onRequestTrip?: () => void;
};

export default function HomeScreen({
  token,
  passengerId,
  onRequestTrip,
}: Props) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTrips = useCallback(async () => {
    try {
      setError('');
      const result = await getMyTrips(token, passengerId);
      setTrips(result.trips);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao carregar viagens.'
      );
    } finally {
      setLoading(false);
    }
  }, [token, passengerId]);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>NÔDJUNTA</Text>
      <Text style={styles.subtitle}>MOBILIDADE</Text>

      <TouchableOpacity
        style={styles.requestButton}
        onPress={onRequestTrip}
      >
        <Text style={styles.buttonText}>Solicitar uma viagem</Text>
      </TouchableOpacity>

      <Text style={styles.heading}>As minhas viagens</Text>

      {loading ? (
        <ActivityIndicator size="large" />
      ) : error ? (
        <TouchableOpacity onPress={loadTrips}>
          <Text style={styles.error}>{error}</Text>
          <Text>Toque para tentar novamente.</Text>
        </TouchableOpacity>
      ) : (
        <FlatList
          data={trips}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={loadTrips}
            />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>
              Ainda não tens viagens.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.tripCard}>
              <Text>Origem: {item.origin}</Text>
              <Text>Destino: {item.destination}</Text>
              <Text>Preço: {item.price}</Text>
              <Text>Estado: {item.status}</Text>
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
    backgroundColor: '#F5F7FA',
    padding: 20,
    paddingTop: 55,
  },
  logo: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#087A45',
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    color: '#555',
    marginBottom: 30,
  },
  requestButton: {
    backgroundColor: '#087A45',
    padding: 17,
    borderRadius: 12,
    marginBottom: 30,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  tripCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  empty: {
    textAlign: 'center',
    color: '#777',
    marginTop: 25,
  },
  error: {
    color: 'red',
    marginBottom: 10,
  },
});
