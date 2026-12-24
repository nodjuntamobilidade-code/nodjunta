import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import ScreenHeader from '../components/ScreenHeader';
import TripCard from '../components/TripCard';
import AppButton from '../components/AppButton';
import { colors } from '../theme/colors';

import {
  getActiveTrips,
  TripTracking,
} from '../services/tripTracking';

type Props = {
  token: string;
  onBack: () => void;
  onOpenLocation: (tripId: string) => void;
};

export default function ActiveTripsScreen({
  token,
  onBack,
  onOpenLocation,
}: Props) {
  const [trips, setTrips] = useState<TripTracking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadTrips() {
    setLoading(true);
    setError('');

    try {
      setTrips(await getActiveTrips(token));
    } catch {
      setError('Não foi possível carregar as viagens.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTrips();
  }, [token]);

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
          style={styles.loader}
        />
      ) : (
        <FlatList
          data={trips}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.content}
          ListEmptyComponent={
            <Text>
              {error || 'Não existem viagens ativas.'}
            </Text>
          }
          renderItem={({ item }) => (
            <View>
              <TripCard
                origin={item.origin}
                destination={item.destination}
                status={item.status}
                price={item.price}
                createdAt={item.created_at}
              />

              {item.driver_id &&
                ['accepted', 'in_progress'].includes(item.status) && (
                  <AppButton
                    title="Ver localização"
                    variant="secondary"
                    onPress={() => onOpenLocation(item.id)}
                  />
                )}
            </View>
          )}
        />
      )}

      <View style={styles.footer}>
        <AppButton
          title="Atualizar viagens"
          onPress={loadTrips}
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
  loader: {
    marginTop: 30,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
});
