
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import * as Location from 'expo-location';

import { updateDriverLocation } from '../services/location';

type Props = {
  token: string;
};

export default function DriverGPSScreen({ token }: Props) {
  const [sharing, setSharing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [coordinates, setCoordinates] = useState('');

  useEffect(() => {
    return () => {
      setSharing(false);
    };
  }, []);

  async function startGPS() {
    try {
      setLoading(true);

      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        Alert.alert(
          'Permissão necessária',
          'Autoriza o acesso à localização para utilizar o GPS.'
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      await updateDriverLocation(
        token,
        location.coords.latitude,
        location.coords.longitude
      );

      setCoordinates(
        `${location.coords.latitude}, ${location.coords.longitude}`
      );

      setSharing(true);

      Alert.alert(
        'GPS ativado',
        'A tua localização foi partilhada.'
      );
    } catch (error) {
      Alert.alert(
        'Erro GPS',
        error instanceof Error
          ? error.message
          : 'Não foi possível obter localização.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function refreshGPS() {
    try {
      setLoading(true);

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      await updateDriverLocation(
        token,
        location.coords.latitude,
        location.coords.longitude
      );

      setCoordinates(
        `${location.coords.latitude}, ${location.coords.longitude}`
      );
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Erro ao atualizar GPS.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        NÔDJUNTA GPS
      </Text>

      <Text style={styles.subtitle}>
        Partilha da localização do motorista
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>
          Estado da localização
        </Text>

        <Text style={styles.status}>
          {sharing ? 'GPS ATIVO' : 'GPS DESATIVADO'}
        </Text>

        <Text style={styles.label}>
          Coordenadas atuais
        </Text>

        <Text style={styles.coordinates}>
          {coordinates || 'Sem localização disponível'}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={sharing ? refreshGPS : startGPS}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>
            {sharing ? 'Atualizar localização' : 'Ativar GPS'}
          </Text>
        )}
      </TouchableOpacity>

      <Text style={styles.info}>
        A localização é atualizada quando solicitares
        uma atualização neste ecrã.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 22,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#087A45',
  },
  subtitle: {
    color: '#666',
    marginBottom: 30,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 25,
  },
  label: {
    color: '#777',
    marginBottom: 10,
  },
  status: {
    color: '#087A45',
    fontWeight: 'bold',
    fontSize: 20,
    marginBottom: 25,
  },
  coordinates: {
    fontSize: 14,
    color: '#333',
  },
  button: {
    backgroundColor: '#087A45',
    padding: 17,
    borderRadius: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  info: {
    color: '#777',
    marginTop: 20,
    textAlign: 'center',
  },
});
