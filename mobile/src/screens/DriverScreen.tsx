
import React, { useCallback, useEffect, useState } from 'react';

import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import { Trip } from '../services/trips';

type Props = {
  token: string;
  driverId: string;
};

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function DriverScreen({
  token,
  driverId,
}: Props) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTrips = useCallback(async () => {
    try {
      setError('');

      if (!API_URL) {
        throw new Error('URL da API não configurada.');
      }

      const response = await fetch(`${API_URL}/api/trips`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao carregar viagens.');
      }

      setTrips(
        (result.trips || []).filter(
          (trip: Trip) => trip.status === 'pending'
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro inesperado.'
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>NÔDJUNTA MOTORISTA</Text>
      <Text style={styles.subtitle}>
        Painel do motorista
      </Text>

      <Text style={styles.heading}>
        Viagens disponíveis
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#087A45" />
      ) : error ? (
        <TouchableOpacity onPress={loadTrips}>
          <Text style={styles.error}>{error}</Text>
          <Text>Tocar para tentar novamente.</Text>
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
              Não existem viagens disponíveis.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.route}>
                {item.origin} → {item.destination}
              </Text>

              <Text>Preço: {item.price}</Text>
              <Text>Estado: {item.status}</Text>
              <Text style={styles.id}>
                Viagem: {item.id}
              </Text>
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
    padding: 20,
    paddingTop: 55,
    backgroundColor: '#F5F7FA',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#087A45',
  },
  subtitle: {
    color: '#666',
    marginBottom: 30,
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    marginBottom: 14,
  },
  route: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  id: {
    color: '#777',
    fontSize: 11,
    marginTop: 8,
  },
  empty: {
    color: '#777',
    textAlign: 'center',
    marginTop: 25,
  },
  error: {
    color: 'red',
    marginBottom: 10,
  },
});
