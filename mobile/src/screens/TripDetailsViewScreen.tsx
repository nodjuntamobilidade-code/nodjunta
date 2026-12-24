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
  StyleSheet,
} from 'react-native';

import ScreenHeader from '../components/ScreenHeader';
import AppButton from '../components/AppButton';

import {
  getTrackingTrips,
  TripTracking,
} from '../services/tripTracking';

import { colors } from '../theme/colors';

type Props = {
  token: string;
  tripId: string;
  onBack: () => void;
  onOpenLocation: (tripId: string) => void;
};

const statusLabels: Record<string, string> = {
  pending: 'Pendente',
  accepted: 'Aceite',
  in_progress: 'Em andamento',
  completed: 'Concluída',
  cancelled: 'Cancelada',
};

export default function TripDetailsViewScreen({
  token,
  tripId,
  onBack,
  onOpenLocation,
}: Props) {
  const [trip, setTrip] =
    useState<TripTracking | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTrip = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const trips = await getTrackingTrips(token);

      const found = trips.find(
        item => item.id === tripId
      );

      if (!found) {
        setTrip(null);
        setError('Viagem não encontrada.');
        return;
      }

      setTrip(found);
    } catch {
      setError(
        'Não foi possível carregar a viagem.'
      );
    } finally {
      setLoading(false);
    }
  }, [token, tripId]);

  useEffect(() => {
    loadTrip();
  }, [loadTrip]);

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Detalhes da viagem"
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
        >
          {error ? (
            <>
              <Text style={styles.text}>
                {error}
              </Text>

              <AppButton
                title="Tentar novamente"
                onPress={loadTrip}
              />
            </>
          ) : trip ? (
            <>
              <View style={styles.card}>
                <Text style={styles.label}>
                  Estado
                </Text>
                <Text style={styles.value}>
                  {statusLabels[trip.status] ??
                    trip.status}
                </Text>

                <Text style={styles.label}>
                  Origem
                </Text>
                <Text style={styles.value}>
                  {trip.origin}
                </Text>

                <Text style={styles.label}>
                  Destino
                </Text>
                <Text style={styles.value}>
                  {trip.destination}
                </Text>

                <Text style={styles.label}>
                  Preço
                </Text>
                <Text style={styles.value}>
                  {trip.price != null
                    ? `${trip.price} FCFA`
                    : 'Por definir'}
                </Text>

                <Text style={styles.label}>
                  Data
                </Text>
                <Text style={styles.value}>
                  {new Date(
                    trip.created_at
                  ).toLocaleString('pt-PT')}
                </Text>
              </View>

              {(trip.status === 'accepted' ||
                trip.status === 'in_progress') && (
                <AppButton
                  title="Ver localização"
                  onPress={() =>
                    onOpenLocation(trip.id)
                  }
                />
              )}

              <AppButton
                title="Atualizar detalhes"
                onPress={loadTrip}
                variant="secondary"
              />
            </>
          ) : null}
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
  card: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    gap: 8,
  },
  label: {
    fontSize: 14,
    color: '#666666',
    marginTop: 8,
  },
  value: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  text: {
    fontSize: 16,
    color: colors.text,
  },
});
