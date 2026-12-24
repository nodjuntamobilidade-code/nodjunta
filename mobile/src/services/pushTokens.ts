import { registerNotifications } from './notifications';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function registerPushToken(
  accessToken: string
): Promise<string | null> {
  if (!API_URL) {
    throw new Error('API não configurada.');
  }

  const pushToken = await registerNotifications();

  if (!pushToken) return null;

  const response = await fetch(
    `${API_URL.replace(/\/$/, '')}/push-tokens`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token: pushToken }),
    }
  );

  if (!response.ok) {
    throw new Error('Não foi possível registar o token push.');
  }

  return pushToken;
}

export async function removePushToken(
  accessToken: string,
  pushToken: string
): Promise<void> {
  if (!API_URL) return;

  const response = await fetch(
    `${API_URL.replace(/\/$/, '')}/push-tokens`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token: pushToken }),
    }
  );

  if (!response.ok) {
    throw new Error('Não foi possível remover o token push.');
  }
}
