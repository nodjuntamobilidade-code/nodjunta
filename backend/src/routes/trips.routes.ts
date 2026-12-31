import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { getServiceClient } from '../config/supabase';
import { estimateFare } from '../services/fare.service';
import { notify } from '../services/notify.service';

const router = Router();

type DriverRecord = {
  id: string;
  verification_status: string;
};

async function getApprovedDriver(
  supabase: any,
  userId: string
): Promise<DriverRecord | null> {
  const { data } = await supabase
    .from('driver_profiles')
    .select('id, verification_status')
    .eq('id', userId)
    .maybeSingle();

  if (!data || data.verification_status !== 'approved') {
    return null;
  }

  return data as DriverRecord;
}

// ESTIMATIVA DE PREÇO
router.post('/estimate', authenticate, async (req, res) => {
  const { distance_km, duration_min } = req.body ?? {};

  return res.json({
    currency: 'XOF',
    estimated_price: estimateFare({
      distanceKm: Number(distance_km),
      durationMin: Number(duration_min),
    }),
  });
});

// SOLICITAR VIAGEM
router.post('/', authenticate, async (req, res) => {
  try {
    const supabase = res.locals.supabase;
    const passengerId = res.locals.user.id;

    const {
      pickup_address,
      destination_address,
      pickup_lat,
      pickup_lng,
      destination_lat,
      destination_lng,
      distance_km,
      duration_min,
    } = req.body ?? {};

    if (
      typeof pickup_address !== 'string' ||
      !pickup_address.trim() ||
      typeof destination_address !== 'string' ||
      !destination_address.trim()
    ) {
      return res.status(400).json({
        error: 'A origem e o destino são obrigatórios.',
      });
    }

    const estimatedPrice = estimateFare({
      distanceKm: Number(distance_km),
      durationMin: Number(duration_min),
    });

    const { data, error } = await supabase
      .from('trips')
      .insert({
        passenger_id: passengerId,
        pickup_address: pickup_address.trim(),
        destination_address: destination_address.trim(),
        pickup_lat: pickup_lat ?? null,
        pickup_lng: pickup_lng ?? null,
        destination_lat: destination_lat ?? null,
        destination_lng: destination_lng ?? null,
        distance_km: distance_km ?? null,
        duration_min: duration_min ?? null,
        estimated_price: estimatedPrice,
        status: 'requested',
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(201).json({ trip: data });
  } catch {
    return res.status(500).json({
      error: 'Erro ao solicitar viagem.',
    });
  }
});

// VIAGENS DISPONÍVEIS (motorista aprovado)
router.get('/available', authenticate, async (req, res) => {
  try {
    const supabase = res.locals.supabase;

    const driver = await getApprovedDriver(supabase, res.locals.user.id);

    if (!driver) {
      return res.status(403).json({
        error: 'Apenas motoristas aprovados podem ver pedidos.',
      });
    }

    const { data, error } = await supabase
      .from('trips')
      .select('*')
      .eq('status', 'requested')
      .is('driver_id', null)
      .order('created_at', { ascending: true });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.json({ trips: data ?? [] });
  } catch {
    return res.status(500).json({
      error: 'Erro ao consultar pedidos.',
    });
  }
});

// HISTÓRICO / VIAGENS DO UTILIZADOR
async function listMyTrips(req: any, res: any) {
  try {
    const supabase = res.locals.supabase;
    const userId = res.locals.user.id;

    const { data, error } = await supabase
      .from('trips')
      .select('*')
      .or(`passenger_id.eq.${userId},driver_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.json({ trips: data ?? [] });
  } catch {
    return res.status(500).json({
      error: 'Erro ao consultar viagens.',
    });
  }
}

router.get('/', authenticate, listMyTrips);
router.get('/my-trips', authenticate, listMyTrips);

// CONSULTAR UMA VIAGEM
router.get('/:id', authenticate, async (req, res) => {
  try {
    const supabase = res.locals.supabase;
    const userId = res.locals.user.id;

    const { data, error } = await supabase
      .from('trips')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    if (!data) {
      return res.status(404).json({ error: 'Viagem não encontrada.' });
    }

    if (data.passenger_id !== userId && data.driver_id !== userId) {
      return res.status(403).json({
        error: 'Não tens autorização para consultar esta viagem.',
      });
    }

    return res.json({ trip: data });
  } catch {
    return res.status(500).json({
      error: 'Erro ao consultar viagem.',
    });
  }
});

// ACEITAR VIAGEM
router.patch('/:id/accept', authenticate, async (req, res) => {
  try {
    const supabase = res.locals.supabase;
    const driverId = res.locals.user.id;

    const driver = await getApprovedDriver(supabase, driverId);

    if (!driver) {
      return res.status(403).json({
        error: 'Motorista não autorizado.',
      });
    }

    const { data, error } = await supabase
      .from('trips')
      .update({
        driver_id: driverId,
        status: 'accepted',
        accepted_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .eq('status', 'requested')
      .is('driver_id', null)
      .select()
      .maybeSingle();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    if (!data) {
      return res.status(409).json({
        error: 'Esta viagem já foi aceite ou não está disponível.',
      });
    }

    await notify({
      userId: data.passenger_id,
      tripId: data.id,
      type: 'trip_accepted',
      title: 'Viagem aceite',
      message: 'Um motorista aceitou a tua viagem e está a caminho.',
    });

    return res.json({
      message: 'Viagem aceite.',
      trip: data,
    });
  } catch {
    return res.status(500).json({
      error: 'Erro ao aceitar viagem.',
    });
  }
});

// INICIAR / CONCLUIR VIAGEM
router.patch('/:id/status', authenticate, async (req, res) => {
  try {
    const supabase = res.locals.supabase;
    const userId = res.locals.user.id;
    const { status } = req.body ?? {};

    const transitions: Record<string, string> = {
      in_progress: 'accepted',
      completed: 'in_progress',
    };

    if (!status || !(status in transitions)) {
      return res.status(400).json({
        error: 'Estado inválido. Usa in_progress ou completed.',
      });
    }

    const driver = await getApprovedDriver(supabase, userId);

    if (!driver) {
      return res.status(403).json({
        error: 'Apenas motoristas aprovados podem atualizar viagens.',
      });
    }

    const now = new Date().toISOString();

    const update: Record<string, unknown> = { status };

    if (status === 'in_progress') update.started_at = now;
    if (status === 'completed') update.completed_at = now;

    const { data, error } = await supabase
      .from('trips')
      .update(update)
      .eq('id', req.params.id)
      .eq('driver_id', userId)
      .eq('status', transitions[status])
      .select()
      .maybeSingle();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    if (!data) {
      return res.status(409).json({
        error: 'Viagem não encontrada ou transição de estado inválida.',
      });
    }

    if (status === 'completed') {
      await completeTrip(data);
    }

    await notify({
      userId: data.passenger_id,
      tripId: data.id,
      type: status === 'completed' ? 'trip_completed' : 'trip_started',
      title: status === 'completed' ? 'Viagem concluída' : 'Viagem iniciada',
      message:
        status === 'completed'
          ? 'Chegaste ao destino. Avalia o teu motorista.'
          : 'A tua viagem começou. Boa viagem!',
    });

    return res.json({
      message:
        status === 'completed'
          ? 'Viagem concluída.'
          : 'Viagem iniciada.',
      trip: data,
    });
  } catch {
    return res.status(500).json({
      error: 'Erro ao atualizar viagem.',
    });
  }
});

/**
 * Fecha a viagem: fixa o valor final e regista o pagamento em dinheiro
 * como pendente. Nenhum pagamento é processado automaticamente.
 */
async function completeTrip(trip: any) {
  const supabase = getServiceClient();

  if (!supabase) {
    return;
  }

  const finalPrice = Number(trip.final_price ?? trip.estimated_price ?? 0);

  if (!trip.final_price) {
    await supabase
      .from('trips')
      .update({ final_price: finalPrice })
      .eq('id', trip.id);
  }

  const { error } = await supabase.from('payments').insert({
    trip_id: trip.id,
    amount: finalPrice,
    currency: 'XOF',
    payment_method: 'cash',
    status: 'pending',
  });

  if (error && error.code !== '23505') {
    console.error('Erro ao registar pagamento:', error.message);
  }
}

// CANCELAR VIAGEM
router.patch('/:id/cancel', authenticate, async (req, res) => {
  try {
    const supabase = res.locals.supabase;
    const userId = res.locals.user.id;
    const { reason } = req.body ?? {};

    const { data: trip, error: findError } = await supabase
      .from('trips')
      .select('id, passenger_id, driver_id, status')
      .eq('id', req.params.id)
      .maybeSingle();

    if (findError) {
      return res.status(400).json({ error: findError.message });
    }

    if (!trip) {
      return res.status(404).json({ error: 'Viagem não encontrada.' });
    }

    const isPassenger = trip.passenger_id === userId;
    const isDriver = trip.driver_id === userId;

    if (!isPassenger && !isDriver) {
      return res.status(403).json({
        error: 'Não tens autorização para cancelar esta viagem.',
      });
    }

    if (!['requested', 'accepted'].includes(trip.status)) {
      return res.status(409).json({
        error: 'Esta viagem já não pode ser cancelada.',
      });
    }

    const { data, error } = await supabase
      .from('trips')
      .update({
        status: 'cancelled',
        cancelled_at: new Date().toISOString(),
        cancellation_reason:
          typeof reason === 'string' && reason.trim()
            ? reason.trim()
            : null,
      })
      .eq('id', req.params.id)
      .select()
      .maybeSingle();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    if (!data) {
      return res.status(409).json({
        error: 'Não foi possível cancelar a viagem.',
      });
    }

    const otherParty = isPassenger ? trip.driver_id : trip.passenger_id;

    if (otherParty) {
      await notify({
        userId: otherParty,
        tripId: trip.id,
        type: 'trip_cancelled',
        title: 'Viagem cancelada',
        message: isPassenger
          ? 'O passageiro cancelou a viagem.'
          : 'O motorista cancelou a viagem.',
      });
    }

    return res.json({ message: 'Viagem cancelada.', trip: data });
  } catch {
    return res.status(500).json({
      error: 'Erro ao cancelar viagem.',
    });
  }
});

// AVALIAR MOTORISTA
router.post('/:id/rate', authenticate, async (req, res) => {
  try {
    const supabase = res.locals.supabase;
    const passengerId = res.locals.user.id;
    const { rating, comment } = req.body ?? {};

    const value = Number(rating);

    if (!Number.isInteger(value) || value < 1 || value > 5) {
      return res.status(400).json({
        error: 'A avaliação deve ser um número inteiro entre 1 e 5.',
      });
    }

    const { data: trip, error: findError } = await supabase
      .from('trips')
      .select('id, passenger_id, driver_id, status')
      .eq('id', req.params.id)
      .maybeSingle();

    if (findError) {
      return res.status(400).json({ error: findError.message });
    }

    if (!trip || trip.passenger_id !== passengerId) {
      return res.status(404).json({ error: 'Viagem não encontrada.' });
    }

    if (trip.status !== 'completed' || !trip.driver_id) {
      return res.status(409).json({
        error: 'Só podes avaliar viagens concluídas.',
      });
    }

    // Uma viagem só pode ser avaliada uma vez. Verificamos antes do insert
    // para devolver 409 sem provocar um erro de chave duplicada na base.
    const { data: existing, error: existingError } = await supabase
      .from('ratings')
      .select('id')
      .eq('trip_id', trip.id)
      .maybeSingle();

    if (existingError) {
      return res.status(400).json({ error: existingError.message });
    }

    if (existing) {
      return res.status(409).json({
        error: 'Esta viagem já foi avaliada.',
      });
    }

    const { data, error } = await supabase
      .from('ratings')
      .insert({
        trip_id: trip.id,
        passenger_id: passengerId,
        driver_id: trip.driver_id,
        rating: value,
        comment:
          typeof comment === 'string' && comment.trim()
            ? comment.trim()
            : null,
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({
          error: 'Esta viagem já foi avaliada.',
        });
      }

      return res.status(400).json({ error: error.message });
    }

    return res.status(201).json({ rating: data });
  } catch {
    return res.status(500).json({
      error: 'Erro ao registar avaliação.',
    });
  }
});

export default router;
