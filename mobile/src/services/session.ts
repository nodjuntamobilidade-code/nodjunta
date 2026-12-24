import * as SecureStore from 'expo-secure-store';

const SESSION_KEY = 'nodjunta_session';

export type Session = {
  accessToken: string;
  userId: string;
};

export async function saveSession(
  session: Session
): Promise<void> {
  await SecureStore.setItemAsync(
    SESSION_KEY,
    JSON.stringify(session)
  );
}

export async function getSession(): Promise<Session | null> {
  const stored = await SecureStore.getItemAsync(SESSION_KEY);

  if (!stored) return null;

  try {
    const session = JSON.parse(stored) as Session;

    if (!session.accessToken || !session.userId) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}
