import React from 'react';

import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

type Props = {
  status: string;
};

const config: Record<
  string,
  {
    label: string;
    background: string;
    color: string;
  }
> = {
  pending: {
    label: 'Pendente',
    background: '#FEF3C7',
    color: '#92400E',
  },
  paid: {
    label: 'Pago',
    background: '#DCFCE7',
    color: '#166534',
  },
  completed: {
    label: 'Concluído',
    background: '#DCFCE7',
    color: '#166534',
  },
  failed: {
    label: 'Falhou',
    background: '#FEE2E2',
    color: '#991B1B',
  },
  cancelled: {
    label: 'Cancelado',
    background: '#FEE2E2',
    color: '#991B1B',
  },
  refunded: {
    label: 'Reembolsado',
    background: '#DBEAFE',
    color: '#1E40AF',
  },
};

export default function PaymentStatusBadge({
  status,
}: Props) {
  const item = config[status] ?? {
    label: status || 'Desconhecido',
    background: '#E5E7EB',
    color: '#374151',
  };

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: item.background },
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: item.color },
        ]}
      >
        {item.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
  },
});
