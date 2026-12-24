
import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Trip } from '../services/trips';

type Props = {
  trip: Trip;
  onBack?: () => void;
};

export default function TripDetailsScreen({
  trip,
  onBack,
}: Props) {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>← Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Detalhes da viagem</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Local de partida</Text>
        <Text style={styles.value}>{trip.origin}</Text>

        <Text style={styles.label}>Destino</Text>
        <Text style={styles.value}>{trip.destination}</Text>

        <Text style={styles.label}>Preço</Text>
        <Text style={styles.value}>{trip.price}</Text>

        <Text style={styles.label}>Estado da viagem</Text>
        <Text style={styles.status}>{trip.status}</Text>

        <Text style={styles.label}>Identificação</Text>
        <Text style={styles.id}>{trip.id}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 22,
    paddingTop: 55,
  },
  back: {
    color: '#087A45',
    fontSize: 16,
    marginBottom: 30,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#087A45',
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
  },
  label: {
    color: '#777',
    marginTop: 15,
    fontSize: 14,
  },
  value: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 5,
  },
  status: {
    color: '#087A45',
    fontWeight: 'bold',
    fontSize: 17,
    marginTop: 5,
  },
  id: {
    fontSize: 12,
    marginTop: 5,
  },
});
