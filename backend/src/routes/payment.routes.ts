import { Router, Request, Response } from 'express';

import { supabase } from '../config/supabase';

const router = Router();

async function getAuthenticatedUser(req: Request) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith('Bearer ')) {
    return null;
  }

  const token = authorization.slice(7).trim();

  if (!token) {
    return null;
  }

  const { data, error } =
    await supabase.auth.getUser(token);

  if (error || !data.user) {
    return null;
  }

  return data.user;
}

// Histórico de pagamentos do passageiro
router.get(
  '/my-payments',
  async (req: Request, res: Response) => {
    try {
      const user = await getAuthenticatedUser(req);

      if (!user) {
        return res.status(401).json({
          error: 'Sessão inválida.',
        });
      }

      const {
        data: trips,
        error: tripsError,
      } = await supabase
        .from('trips')
        .select('id, origin, destination')
        .eq('passenger_id', user.id);

      if (tripsError) {
        throw tripsError;
      }

      if (!trips?.length) {
        return res.json({ payments: [] });
      }

      const tripIds = trips.map(trip => trip.id);

      const {
        data: payments,
        error: paymentsError,
      } = await supabase
        .from('payments')
        .select(
          'id, trip_id, amount, currency, payment_method, status, created_at'
        )
        .in('trip_id', tripIds)
        .order('created_at', { ascending: false });

      if (paymentsError) {
        throw paymentsError;
      }

      const tripsById = new Map(
        trips.map(trip => [trip.id, trip])
      );

      const history = (payments ?? []).map(payment => {
        const trip = tripsById.get(payment.trip_id);

        return {
          ...payment,
          origin: trip?.origin ?? '',
          destination: trip?.destination ?? '',
        };
      });

      return res.json({
        payments: history,
      });
    } catch (error) {
      console.error('Erro no histórico:', error);

      return res.status(500).json({
        error: 'Não foi possível carregar os pagamentos.',
      });
    }
  }
);

// Consultar pagamento de uma viagem
router.get(
  '/trip/:tripId',
  async (req: Request, res: Response) => {
    try {
      const user = await getAuthenticatedUser(req);

      if (!user) {
        return res.status(401).json({
          error: 'Sessão inválida.',
        });
      }

      const { tripId } = req.params;

      const {
        data: trip,
        error: tripError,
      } = await supabase
        .from('trips')
        .select('id, passenger_id, driver_id')
        .eq('id', tripId)
        .maybeSingle();

      if (tripError) {
        throw tripError;
      }

      if (
        !trip ||
        (
          trip.passenger_id !== user.id &&
          trip.driver_id !== user.id
        )
      ) {
        return res.status(404).json({
          error: 'Viagem não encontrada.',
        });
      }

      const {
        data: payment,
        error,
      } = await supabase
        .from('payments')
        .select(
          'id, trip_id, amount, currency, payment_method, status, created_at'
        )
        .eq('trip_id', tripId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        throw error;
      }

      return res.json({ payment });
    } catch (error) {
      console.error('Erro no pagamento:', error);

      return res.status(500).json({
        error: 'Não foi possível consultar o pagamento.',
      });
    }
  }
);

export default router;
