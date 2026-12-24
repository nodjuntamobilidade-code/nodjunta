import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { getTripStatus } from '../utils/tripStatus';

type Props = {
  status: string;
};

export default function TripStatusBadge({ status }: Props) {
  const info = getTripStatus(status);

  return (
    <View
      style={[
        styles.badge,
        { borderColor: info.color },
      ]}
    >
      <View
        style={[
          styles.dot,
          { backgroundColor: info.color },
        ]}
      />

      <Text
        style={[
          styles.label,
          { color: info.color },
        ]}
      >
        {info.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
});
