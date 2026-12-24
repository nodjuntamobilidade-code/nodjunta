
const API_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_URL) {
  console.warn('EXPO_PUBLIC_API_URL não está configurada.');
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
};

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  if (!API_URL) {
    throw new Error('URL do backend não configurada.');
  }

  const response = await fetch(
    `${API_URL.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`,
    {
      method: options.method ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      body: options.body
        ? JSON.stringify(options.body)
        : undefined,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ?? `Erro HTTP: ${response.status}`
    );
  }

  return data as T;
}
