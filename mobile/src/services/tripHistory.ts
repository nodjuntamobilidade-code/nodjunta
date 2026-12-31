const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type HistoryTrip = {
  id: string;
  passenger_id: string;
  driver_id: string | null;
  origin: string;
  destination: string;
  price: number | null;
  status: string;
  created_at: string;
};

export async function getTripHistory(
  token: string
): Promise<HistoryTrip[]> {
  if (!API_URL) {
    throw new Error('API não configurada.');
  }

  const response = await fetch(
    `${API_URL.replace(/\/$/, '')}/api/trips/my-trips`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao carregar histórico.');
  }

  const raw = Array.isArray(data) ? data : data.trips ?? [];

  const trips: HistoryTrip[] = raw.map((trip: any) => ({
    id: trip.id,
    passenger_id: trip.passenger_id,
    driver_id: trip.driver_id,
    origin: trip.pickup_address ?? '',
    destination: trip.destination_address ?? '',
    price: Number(trip.final_price ?? trip.estimated_price ?? 0),
    status: trip.status,
    created_at: trip.created_at,
  }));

  return trips.filter(
    trip =>
      trip.status === 'completed' ||
      trip.status === 'cancelled'
  );
}
