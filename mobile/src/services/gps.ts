import { apiRequest } from './api';

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export function updateLocation(
  token: string,
  coordinates: Coordinates
) {
  return apiRequest<{ success: boolean }>(
    '/locations',
    {
      method: 'POST',
      token,
      body: coordinates,
    }
  );
}
