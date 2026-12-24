
const API_URL = process.env.EXPO_PUBLIC_API_URL;

async function driverRequest(
  endpoint: string,
  token: string,
  method: string = 'PATCH',
  body?: object
) {
  if (!API_URL) {
    throw new Error('URL da API não configurada.');
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || 'Operação não realizada.');
  }

  return result;
}

export function acceptTrip(token: string, tripId: string) {
  return driverRequest(
    `/api/trips/${tripId}/accept`,
    token
  );
}

export function updateTripStatus(
  token: string,
  tripId: string,
  status: 'in_progress' | 'completed' | 'cancelled'
) {
  return driverRequest(
    `/api/trips/${tripId}/status`,
    token,
    'PATCH',
    { status }
  );
}
