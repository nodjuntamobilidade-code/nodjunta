
const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type Driver = {
  id: string;
  name?: string;
  phone?: string;
  status?: string;
};

export async function getDrivers(token: string) {
  if (!API_URL) {
    throw new Error('URL da API não configurada.');
  }

  const response = await fetch(`${API_URL}/api/drivers`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || 'Erro ao carregar motoristas.');
  }

  return result.drivers as Driver[];
}
