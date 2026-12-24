const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type AppNotification = {
  id: string;
  user_id: string;
  trip_id: string | null;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
};

async function notificationRequest<T>(
  path: string,
  token: string,
  method: 'GET' | 'PATCH' = 'GET'
): Promise<T> {
  if (!API_URL) {
    throw new Error('API não configurada.');
  }

  const response = await fetch(
    `${API_URL.replace(/\/$/, '')}/notifications${path}`,
    {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error || 'Erro nas notificações.'
    );
  }

  return data as T;
}

export function getNotifications(token: string) {
  return notificationRequest<AppNotification[]>(
    '',
    token
  );
}

export function markNotificationRead(
  token: string,
  id: string
) {
  return notificationRequest<AppNotification>(
    `/${encodeURIComponent(id)}/read`,
    token,
    'PATCH'
  );
}
