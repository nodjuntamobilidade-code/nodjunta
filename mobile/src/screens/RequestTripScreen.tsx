
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { createTrip } from '../services/trips';

type Props = {
  token: string;
  passengerId: string;
  onBack?: () => void;
  onSuccess?: () => void;
};

export default function RequestTripScreen({
  token,
  passengerId,
  onBack,
  onSuccess,
}: Props) {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRequest() {
    if (!origin.trim() || !destination.trim()) {
      Alert.alert(
        'Atenção',
        'Preenche a origem e o destino.'
      );
      return;
    }

    try {
      setLoading(true);

      await createTrip(token, {
        passenger_id: passengerId,
        origin: origin.trim(),
        destination: destination.trim(),
      });

      Alert.alert(
        'Sucesso',
        'A tua viagem foi solicitada!',
        [
          {
            text: 'OK',
            onPress: onSuccess,
          },
        ]
      );

      setOrigin('');
      setDestination('');
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível solicitar a viagem.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>← Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.title}>
        Solicitar viagem
      </Text>

      <Text style={styles.label}>
        Local de partida
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Ex.: Praça de Bissau"
        value={origin}
        onChangeText={setOrigin}
      />

      <Text style={styles.label}>
        Destino
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Ex.: Aeroporto de Bissau"
        value={destination}
        onChangeText={setDestination}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleRequest}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>
            Confirmar pedido
          </Text>
        )}
      </TouchableOpacity>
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
    fontSize: 27,
    fontWeight: 'bold',
    color: '#087A45',
    marginBottom: 30,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    padding: 15,
    marginBottom: 22,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#087A45',
    padding: 17,
    borderRadius: 10,
    marginTop: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
