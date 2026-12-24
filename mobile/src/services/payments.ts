const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type Payment = {
  id: string;
  trip_id: string;
  amount: number;
  method: string;
  status: string;
  created_at: string;
};

export async function getTripPayment(
  token: string,
  tripId: string
): Promise<Payment | null> {
  if (!API_URL) {
    throw new Error('API não configurada.');
  }

  const response = await fetch(
    `${API_URL.replace(/\/$/, '')}/payments/${encodeURIComponent(tripId)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (response.status === 404) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error || 'Erro ao consultar pagamento.'
    );
  }

  if (Array.isArray(data)) {
    return data[0] ?? null;
  }

  return data.payment ?? data ?? null;
}
