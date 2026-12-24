import {
  getTrackingTrips,
} from './tripTracking';

import {
  getTripPayment,
} from './payments';

export type PaymentHistoryItem = {
  tripId: string;
  origin: string;
  destination: string;
  amount: number;
  status: string;
  method?: string | null;
  reference?: string | null;
  created_at?: string | null;
};

export async function getPaymentHistory(
  token: string,
  passengerId: string
): Promise<PaymentHistoryItem[]> {
  const trips = await getTrackingTrips(token);

  const passengerTrips = trips.filter(
    trip => trip.passenger_id === passengerId
  );

  const results: PaymentHistoryItem[] = [];

  for (const trip of passengerTrips) {
    const payment = await getTripPayment(
      token,
      trip.id
    );

    if (payment) {
      results.push({
        tripId: trip.id,
        origin: trip.origin,
        destination: trip.destination,
        amount: payment.amount,
        status: payment.status,
        method: payment.method,
        reference: payment.reference,
        created_at: payment.created_at,
      });
    }
  }

  return results.sort((a, b) => {
    const dateA = a.created_at
      ? Date.parse(a.created_at) || 0
      : 0;

    const dateB = b.created_at
      ? Date.parse(b.created_at) || 0
      : 0;

    return dateB - dateA;
  });
}
