import React from 'react';

import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import PaymentStatusBadge from './PaymentStatusBadge';
import { colors } from '../theme/colors';

type Props = {
  amount: number;
  status: string;
  method?: string | null;
  reference?: string | null;
  createdAt?: string | null;
};

export default function PaymentCard({
  amount,
  status,
  method,
  reference,
  createdAt,
}: Props) {
  const formattedDate = createdAt
    ? new Date(createdAt)
    : null;

  const validDate =
    formattedDate &&
    !Number.isNaN(formattedDate.getTime());

  return (
    <View style={styles.card}>
      <Text style={styles.label}>
        Valor do pagamento
      </Text>

      <Text style={styles.amount}>
        {amount.toLocaleString('fr-FR')} FCFA
      </Text>

      <PaymentStatusBadge status={status} />

      <View style={styles.divider} />

      <Text style={styles.label}>
        Método de pagamento
      </Text>

      <Text style={styles.value}>
        {method || 'Não definido'}
      </Text>

      {reference && (
        <>
          <Text style={styles.label}>
            Referência
          </Text>

          <Text
            style={styles.value}
            selectable
          >
            {reference}
          </Text>
        </>
      )}

      {validDate && formattedDate && (
        <>
          <Text style={styles.label}>
            Data
          </Text>

          <Text style={styles.value}>
            {formattedDate.toLocaleString('pt-PT')}
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    gap: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  label: {
    fontSize: 14,
    color: '#666666',
  },
  amount: {
    fontSize: 30,
    fontWeight: 'bold',
    color: colors.primaryText,
  },
  value: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 8,
  },
});
