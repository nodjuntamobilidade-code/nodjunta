// Tarifário do NÔDJUNTA MOBILIDADE para Bissau.
// Valores em francos CFA (XOF).

export const FARE = {
  baseFare: 500,
  perKm: 350,
  perMinute: 25,
  minimumFare: 500,
};

export type FareInput = {
  distanceKm?: number | null;
  durationMin?: number | null;
};

/**
 * Estimativa de preço de uma viagem.
 * Arredonda para os 25 XOF mais próximos, como se pratica na rua.
 */
export function estimateFare({
  distanceKm,
  durationMin,
}: FareInput): number {
  const km = typeof distanceKm === 'number' && distanceKm > 0 ? distanceKm : 0;
  const minutes =
    typeof durationMin === 'number' && durationMin > 0 ? durationMin : 0;

  const raw =
    FARE.baseFare + km * FARE.perKm + minutes * FARE.perMinute;

  const rounded = Math.round(raw / 25) * 25;

  return Math.max(FARE.minimumFare, rounded);
}
