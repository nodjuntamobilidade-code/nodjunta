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
  RefreshControl,
  StyleSheet,
} from 'react-native';

import ScreenHeader from '../components/ScreenHeader';
import TripCard from '../components/TripCard';
import AppButton from '../components/AppButton';

import {
  getActiveTrips,
  TripTracking,
} from '../services/tripTracking';

import { colors } from '../theme/colors';

type Props = {
  token: string;
  onBack: () => void;
  onOpenDetails: (tripId: string) => void;
};

export default function ActiveTripsScreen({
  token,
  onBack,
  onOpenDetails,
}: Props) {
  const [trips, setTrips] =
    useState<TripTracking[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] = useState('');

  const loadTrips = useCallback(async () => {
    try {
      setError('');

      const data = await getActiveTrips(token);

      setTrips(data);
    } catch {
      setError(
        'Não foi possível carregar as viagens.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  function handleRefresh() {
    setRefreshing(true);
    loadTrips();
  }

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Viagens ativas"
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
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          }
        >
          {error ? (
            <>
              <Text style={styles.error}>
                {error}
              </Text>

              <AppButton
                title="Tentar novamente"
                onPress={handleRefresh}
              />
            </>
          ) : trips.length === 0 ? (
            <Text style={styles.empty}>
              Não existem viagens ativas.
            </Text>
          ) : (
            trips.map(trip => (
              <TripCard
                key={trip.id}
                origin={trip.origin}
                destination={trip.destination}
                status={trip.status}
                price={trip.price}
                createdAt={trip.created_at}
                onPress={() =>
                  onOpenDetails(trip.id)
                }
              />
            ))
          )}

          <AppButton
            title="Atualizar viagens"
            onPress={handleRefresh}
            variant="secondary"
          />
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
  empty: {
    fontSize: 16,
    textAlign: 'center',
    color: colors.text,
    paddingVertical: 24,
  },
  error: {
    fontSize: 15,
    color: '#B91C1C',
    textAlign: 'center',
  },
});
