import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import ScreenHeader from '../components/ScreenHeader';
import AppButton from '../components/AppButton';
import {
  getTripLocation,
  TripLocation,
} from '../services/location';

import { colors } from '../theme/colors';
import { formatDateTime } from '../utils/dates';

type Props = {
  token: string;
  tripId: string;
  onBack: () => void;
};

export default function TripLocationScreen({
  token,
  tripId,
  onBack,
}: Props) {
  const [location, setLocation] =
    useState<TripLocation | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadLocation() {
    setLoading(true);
    setError('');

    try {
      const result = await getTripLocation(token, tripId);
      setLocation(result);
    } catch {
      setLocation(null);
      setError('Localização indisponível.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLocation();
  }, [token, tripId]);

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Localização da viagem"
        onBack={onBack}
      />

      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : location ? (
          <>
            <Text style={styles.title}>
              Última posição do motorista
            </Text>

            <Text style={styles.line}>
              Latitude: {location.latitude}
            </Text>

            <Text style={styles.line}>
              Longitude: {location.longitude}
            </Text>

            <Text style={styles.line}>
              Atualizado em: {formatDateTime(location.updated_at)}
            </Text>
          </>
        ) : null}

        <AppButton
          title="Atualizar localização"
          onPress={loadLocation}
          loading={loading}
        />
      </View>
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
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primaryText,
    marginBottom: 16,
  },
  line: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 12,
  },
  error: {
    color: colors.danger,
    marginBottom: 12,
  },
});
