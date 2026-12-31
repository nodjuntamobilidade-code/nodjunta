import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import {
  AppNotification,
  getNotifications,
  markNotificationRead,
} from '../services/notificationInbox';

import { colors } from '../theme/colors';

type Props = {
  token: string;
  onBack: () => void;
};

export default function NotificationsScreen({
  token,
  onBack,
}: Props) {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');

    try {
      setItems(await getNotifications(token));
    } catch {
      setError('Não foi possível carregar as notificações.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [token]);

  async function read(item: AppNotification) {
    if (item.is_read) return;

    try {
      const updated = await markNotificationRead(token, item.id);

      setItems(current =>
        current.map(n => n.id === updated.id ? updated : n)
      );
    } catch {
      setError('Não foi possível marcar como lida.');
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>← Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Notificações</Text>

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => item.id}
          onRefresh={load}
          refreshing={loading}
          ListEmptyComponent={
            <Text>Sem notificações.</Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.item,
                !item.is_read && styles.unread,
              ]}
              onPress={() => read(item)}
            >
              <Text style={styles.heading}>{item.title}</Text>
              <Text>{item.body}</Text>
              <Text style={styles.date}>
                {new Date(item.created_at).toLocaleString()}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}

      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  back: {
    color: colors.primaryText,
    fontSize: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  item: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    marginBottom: 10,
  },
  unread: {
    backgroundColor: colors.primaryLight,
  },
  heading: {
    fontWeight: 'bold',
    fontSize: 17,
    marginBottom: 6,
  },
  date: {
    color: '#666666',
    fontSize: 12,
    marginTop: 8,
  },
  error: {
    color: '#B91C1C',
    marginTop: 10,
  },
});
