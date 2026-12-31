import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { colors } from '../theme/colors';
import { formatCFA } from '../utils/currency';
import { formatDateTime } from '../utils/dates';
import TripStatusBadge from './TripStatusBadge';

type Props = {
  origin: string;
  destination: string;
  status: string;
  price: number | string | null;
  createdAt: string;
  onPress?: () => void;
};

export default function TripCard({
  origin,
  destination,
  status,
  price,
  createdAt,
  onPress,
}: Props) {
  const content = (
    <>
      <Text style={styles.label}>Origem</Text>
      <Text style={styles.location}>{origin}</Text>

      <Text style={styles.label}>Destino</Text>
      <Text style={styles.location}>{destination}</Text>

      <TripStatusBadge status={status} />

      <Text style={styles.price}>
        {formatCFA(price)}
      </Text>

      <Text style={styles.date}>
        {formatDateTime(createdAt)}
      </Text>
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={onPress}
        accessibilityRole="button"
      >
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={styles.card}>{content}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  location: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primaryText,
    marginTop: 12,
  },
  date: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 6,
  },
});
