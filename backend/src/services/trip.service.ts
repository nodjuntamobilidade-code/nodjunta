
import { SupabaseClient } from "@supabase/supabase-js";

export interface CreateTripInput {
  passenger_id: string;
  pickup_address: string;
  destination_address: string;
  estimated_price?: number;
}

export class TripService {
  constructor(private readonly supabase: SupabaseClient) {}

  async createTrip(input: CreateTripInput) {
    const { data, error } = await this.supabase
      .from("trips")
      .insert({
        passenger_id: input.passenger_id,
        pickup_address: input.pickup_address,
        destination_address: input.destination_address,
        estimated_price: input.estimated_price ?? null,
        status: "requested",
      })
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  async getTripById(tripId: string) {
    const { data, error } = await this.supabase
      .from("trips")
      .select("*")
      .eq("id", tripId)
      .single();

    if (error) throw error;

    return data;
  }

  async getPassengerTrips(passengerId: string) {
    const { data, error } = await this.supabase
      .from("trips")
      .select("*")
      .eq("passenger_id", passengerId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data ?? [];
  }

  async getDriverTrips(driverId: string) {
    const { data, error } = await this.supabase
      .from("trips")
      .select("*")
      .eq("driver_id", driverId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data ?? [];
  }
}
