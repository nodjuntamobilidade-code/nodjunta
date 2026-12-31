// Serviço de viagens usado pelos ecrãs da aplicação.
//
// A API guarda a origem e o destino como `pickup_address` e
// `destination_address`. Este módulo traduz entre esse formato e o formato
// que os ecrãs já utilizam (`origin`, `destination`, `price`), para que a
// apresentação fique num único sítio.

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type TripStatus =
  | 'requested'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type Trip = {
  id: string;
  passenger_id: string;
  driver_id: string | null;
  vehicle_id: string | null;
  origin: string;
  destination: string;
  pickup_lat: number | null;
  pickup_lng: number | null;
  destination_lat: number | null;
  destination_lng: number | null;
  distance_km: number | null;
  duration_min: number | null;
  status: TripStatus;
  price: number;
  cancellation_reason: string | null;
  created_at: string;
  completed_at: string | null;
};

type ApiTrip = {
  id: string;
  passenger_id: string;
  driver_id: string | null;
  vehicle_id: string | null;
  pickup_address: string;
  destination_address: string;
  pickup_lat: number | null;
  pickup_lng: number | null;
  destination_lat: number | null;
  destination_lng: number | null;
  distance_km: number | null;
  duration_min: number | null;
  status: TripStatus;
  estimated_price: number | null;
  final_price: number | null;
  cancellation_reason: string | null;
  created_at: string;
  completed_at: string | null;
};

function toTrip(trip: ApiTrip): Trip {
  return {
    id: trip.id,
    passenger_id: trip.passenger_id,
    driver_id: trip.driver_id,
    vehicle_id: trip.vehicle_id,
    origin: trip.pickup_address,
    destination: trip.destination_address,
    pickup_lat: trip.pickup_lat,
    pickup_lng: trip.pickup_lng,
    destination_lat: trip.destination_lat,
    destination_lng: trip.destination_lng,
    distance_km: trip.distance_km,
    duration_min: trip.duration_min,
    status: trip.status,
    price: Number(trip.final_price ?? trip.estimated_price ?? 0),
    cancellation_reason: trip.cancellation_reason,
    created_at: trip.created_at,
    completed_at: trip.completed_at,
  };
}

async function request<T>(
  endpoint: string,
  token: string,
  method: 'GET' | 'POST' | 'PATCH' = 'GET',
  body?: unknown
): Promise<T> {
  if (!API_URL) {
    throw new Error('URL da API não configurada.');
  }

  const response = await fetch(
    `${API_URL.replace(/\/$/, '')}${endpoint}`,
    {
      method,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error ?? data.message ?? 'Erro ao comunicar com o servidor.'
    );
  }

  return data as T;
}

export type CreateTripInput = {
  passenger_id?: string;
  origin: string;
  destination: string;
  pickup_lat?: number | null;
  pickup_lng?: number | null;
  destination_lat?: number | null;
  destination_lng?: number | null;
  distance_km?: number | null;
  duration_min?: number | null;
};

export async function createTrip(
  token: string,
  input: CreateTripInput
): Promise<Trip> {
  const result = await request<{ trip: ApiTrip }>(
    '/api/trips',
    token,
    'POST',
    {
      pickup_address: input.origin,
      destination_address: input.destination,
      pickup_lat: input.pickup_lat ?? null,
      pickup_lng: input.pickup_lng ?? null,
      destination_lat: input.destination_lat ?? null,
      destination_lng: input.destination_lng ?? null,
      distance_km: input.distance_km ?? null,
      duration_min: input.duration_min ?? null,
    }
  );

  return toTrip(result.trip);
}

export async function getMyTrips(
  token: string,
  _passengerId?: string
): Promise<{ trips: Trip[] }> {
  const result = await request<{ trips: ApiTrip[] }>(
    '/api/trips/my-trips',
    token
  );

  return { trips: (result.trips ?? []).map(toTrip) };
}

export async function getAvailableTrips(
  token: string
): Promise<{ trips: Trip[] }> {
  const result = await request<{ trips: ApiTrip[] }>(
    '/api/trips/available',
    token
  );

  return { trips: (result.trips ?? []).map(toTrip) };
}

export async function getTrip(
  token: string,
  tripId: string
): Promise<Trip> {
  const result = await request<{ trip: ApiTrip }>(
    `/api/trips/${tripId}`,
    token
  );

  return toTrip(result.trip);
}

export async function cancelTrip(
  token: string,
  tripId: string,
  reason?: string
): Promise<Trip> {
  const result = await request<{ trip: ApiTrip }>(
    `/api/trips/${tripId}/cancel`,
    token,
    'PATCH',
    { reason }
  );

  return toTrip(result.trip);
}

export async function rateTrip(
  token: string,
  tripId: string,
  rating: number,
  comment?: string
): Promise<void> {
  await request(`/api/trips/${tripId}/rate`, token, 'POST', {
    rating,
    comment,
  });
}

export async function estimateTrip(
  token: string,
  distanceKm: number,
  durationMin?: number
): Promise<{ currency: string; estimated_price: number }> {
  return request('/api/trips/estimate', token, 'POST', {
    distance_km: distanceKm,
    duration_min: durationMin,
  });
}
