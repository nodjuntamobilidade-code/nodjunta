
export type TripStatus =
  | 'requested'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface Trip {
  id: string;
  passenger_id: string;
  driver_id: string | null;
  vehicle_id: string | null;

  pickup_address: string;
  destination_address: string;

  status: TripStatus;

  estimated_price: number | null;
  final_price: number | null;

  created_at: string;
  updated_at: string;
}

export interface CreateTripInput {
  pickup_address: string;
  destination_address: string;
  estimated_price?: number;
}

export interface TripResponse {
  success: boolean;
  message?: string;
  trip?: Trip;
  trips?: Trip[];
  total?: number;
}
