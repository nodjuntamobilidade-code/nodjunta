
import React, { useCallback, useEffect, useState } from 'react';

import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';

import { Trip } from '../services/trips';
import {
  acceptTrip,
  updateTripStatus,
} from '../services/driverTrips';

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
  const [busyId, setBusyId] = useState('');

  const loadTrips = useCallback(async () => {
    try {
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
          (trip: Trip) =>
            trip.status === 'pending' ||
            (
              trip.driver_id === driverId &&
              trip.status !== 'completed' &&
              trip.status !== 'cancelled'
            )
        )
      );
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error ? error.message : 'Erro inesperado.'
      );
    } finally {
      setLoading(false);
    }
  }, [token, driverId]);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  async function handleAccept(tripId: string) {
    try {
      setBusyId(tripId);

      await acceptTrip(token, tripId);

      Alert.alert('Sucesso', 'Viagem aceite!');
      await loadTrips();
    } catch (error) {
      Alert.alert(
        'Não foi possível aceitar',
        error instanceof Error ? error.message : 'Erro inesperado.'
      );
      await loadTrips();
    } finally {
      setBusyId('');
    }
  }

  async function handleStatus(
    tripId: string,
    status: 'in_progress' | 'completed'
  ) {
    try {
      setBusyId(tripId);

      await updateTripStatus(token, tripId, status);

      Alert.alert(
        'Sucesso',
        status === 'in_progress'
          ? 'Viagem iniciada.'
          : 'Viagem concluída.'
      );

      await loadTrips();
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error ? error.message : 'Erro inesperado.'
      );
    } finally {
      setBusyId('');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>NÔDJUNTA MOTORISTA</Text>
      <Text style={styles.subtitle}>Painel do motorista</Text>

      <Text style={styles.heading}>Viagens disponíveis</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#087A45" />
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

              {busyId === item.id ? (
                <ActivityIndicator color="#087A45" />
              ) : item.status === 'pending' ? (
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => handleAccept(item.id)}
                >
                  <Text style={styles.buttonText}>
                    Aceitar viagem
                  </Text>
                </TouchableOpacity>
              ) : item.driver_id === driverId &&
                item.status === 'accepted' ? (
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => handleStatus(item.id, 'in_progress')}
                >
                  <Text style={styles.buttonText}>
                    Iniciar viagem
                  </Text>
                </TouchableOpacity>
              ) : item.driver_id === driverId &&
                item.status === 'in_progress' ? (
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => handleStatus(item.id, 'completed')}
                >
                  <Text style={styles.buttonText}>
                    Concluir viagem
                  </Text>
                </TouchableOpacity>
              ) : null}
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
  button: {
    backgroundColor: '#087A45',
    padding: 14,
    borderRadius: 9,
    marginTop: 15,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  empty: {
    color: '#777',
    textAlign: 'center',
    marginTop: 25,
  },
});
