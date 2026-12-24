import { API } from '../config/api';
import type {
  CreateTripInput,
  TripResponse,
} from '../types/trip';

export const tripService = {
  async create(
    token: string,
    data: CreateTripInput
  ): Promise<TripResponse> {
    return API.trips.create(
      token,
      data
    ) as Promise<TripResponse>;
  },

  async getPassengerHistory(
    token: string
  ): Promise<TripResponse> {
    return API.trips.history(
      token
    ) as Promise<TripResponse>;
  },

  async getAvailableTrips(
    token: string
  ): Promise<TripResponse> {
    return API.trips.available(
      token
    ) as Promise<TripResponse>;
  },
};
