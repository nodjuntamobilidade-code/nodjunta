export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type DriverLocation = Coordinates & {
  driver_id: string;
  updated_at: string;
};

export function validCoordinates(
  value: unknown
): value is Coordinates {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const coords = value as Record<string, unknown>;

  return (
    typeof coords.latitude === 'number' &&
    typeof coords.longitude === 'number' &&
    Number.isFinite(coords.latitude) &&
    Number.isFinite(coords.longitude) &&
    coords.latitude >= -90 &&
    coords.latitude <= 90 &&
    coords.longitude >= -180 &&
    coords.longitude <= 180
  );
}
