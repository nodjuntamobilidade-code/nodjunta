import { apiRequest } from './api';

export type TripTracking = {
  id: string;
  passenger_id: string;
  driver_id: string | null;
  origin: string;
  destination: string;
  price: number | null;
  status:
    | 'pending'
    | 'accepted'
    | 'in_progress'
    | 'completed'
    | 'cancelled';
  created_at: string;
};

export async function getTrackingTrips(
  token: string
): Promise<TripTracking[]> {
  const result = await apiRequest<
    TripTracking[] | { trips: TripTracking[] }
  >('/trips', { token });

  return Array.isArray(result) ? result : result.trips ?? [];
}

export function isActiveTrip(trip: TripTracking): boolean {
  return (
    trip.status === 'pending' ||
    trip.status === 'accepted' ||
    trip.status === 'in_progress'
  );
}

export async function getActiveTrips(
  token: string
): Promise<TripTracking[]> {
  const trips = await getTrackingTrips(token);
  return trips.filter(isActiveTrip);
}
