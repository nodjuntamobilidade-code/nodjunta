import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import BrandLogo from './BrandLogo';
import { colors } from '../theme/colors';

type Props = {
  title: string;
  onBack: () => void;
};

export default function ScreenHeader({
  title,
  onBack,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={onBack}
          style={styles.back}
        >
          <Text style={styles.backText}>← Menu</Text>
        </TouchableOpacity>

        <BrandLogo variant="mark" width={26} />
      </View>

      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.chrome,
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {
    paddingVertical: 8,
    paddingRight: 16,
  },
  backText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    color: colors.chromeText,
    fontSize: 22,
    fontWeight: 'bold',
  },
});
