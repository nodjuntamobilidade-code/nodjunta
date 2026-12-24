
const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type DriverLocation = {
  driver_id: string;
  latitude: number;
  longitude: number;
  updated_at: string;
};

async function locationRequest(
  endpoint: string,
  token: string,
  method: string = 'GET',
  body?: object
) {
  if (!API_URL) {
    throw new Error('URL da API não configurada.');
  }

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error || 'Erro na localização.'
    );
  }

  return result;
}

export async function updateDriverLocation(
  token: string,
  latitude: number,
  longitude: number
) {
  return locationRequest(
    '/api/locations/update',
    token,
    'POST',
    { latitude, longitude }
  );
}

export async function getTripLocation(
  token: string,
  tripId: string
): Promise<{ location: DriverLocation | null }> {
  return locationRequest(
    `/api/locations/trip/${encodeURIComponent(tripId)}`,
    token
  );
}
