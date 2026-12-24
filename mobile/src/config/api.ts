
const API_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_URL) {
  console.warn(
    'EXPO_PUBLIC_API_URL não está configurada.'
  );
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  token?: string;
  body?: unknown;
};

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  if (!API_URL) {
    throw new Error(
      'Endereço do backend não configurado.'
    );
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const response = await fetch(
    `${API_URL.replace(/\/$/, '')}${endpoint}`,
    {
      method: options.method ?? 'GET',
      headers,
      body: options.body
        ? JSON.stringify(options.body)
        : undefined,
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message ?? 'Erro ao comunicar com o servidor.'
    );
  }

  return result as T;
}

export const API = {
  health: () => apiRequest('/api/health'),

  login: (email: string, password: string) =>
    apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    }),

  trips: {
    available: (token: string) =>
      apiRequest('/api/trips/available', { token }),

    create: (token: string, data: {
      pickup_address: string;
      destination_address: string;
      estimated_price?: number;
    }) =>
      apiRequest('/api/trips', {
        method: 'POST',
        token,
        body: data,
      }),

    history: (token: string) =>
      apiRequest('/api/trips/my-trips', { token }),
  },
};
