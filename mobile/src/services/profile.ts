const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type UserProfile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: 'passenger' | 'driver' | 'admin';
};

export async function getProfile(
  token: string
): Promise<UserProfile> {
  if (!API_URL) {
    throw new Error('API não configurada.');
  }

  const response = await fetch(
    `${API_URL.replace(/\/$/, '')}/api/profile/me`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error || 'Erro ao carregar perfil.'
    );
  }

  return data.profile ?? data.user ?? data;
}
