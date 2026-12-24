import { Router } from 'express';
import { requireAuth as authenticate } from '../middleware/auth.middleware';

const router = Router();

// Solicitar viagem
router.post('/', authenticate, async (req, res) => {
  try {
    const supabase = res.locals.supabase;
    const passengerId = res.locals.user.id;

    const { origin, destination } = req.body;

    if (!origin || !destination) {
      return res.status(400).json({
        error: 'Origem e destino são obrigatórios.',
      });
    }

    const { data, error } = await supabase
      .from('trips')
      .insert({
        passenger_id: passengerId,
        origin,
        destination,
        price: 0,
        status: 'pending',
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

// Consultar viagens do utilizador
router.get('/', authenticate, async (req, res) => {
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
});

// Aceitar viagem
router.patch('/:id/accept', authenticate, async (req, res) => {
  try {
    const supabase = res.locals.supabase;
    const driverId = res.locals.user.id;

    const { data: driver, error: driverError } = await supabase
      .from('drivers')
      .select('id, is_verified')
      .eq('id', driverId)
      .maybeSingle();

    if (driverError || !driver || !driver.is_verified) {
      return res.status(403).json({
        error: 'Motorista não autorizado.',
      });
    }

    const { data, error } = await supabase
      .from('trips')
      .update({
        driver_id: driverId,
        status: 'accepted',
      })
      .eq('id', req.params.id)
      .eq('status', 'pending')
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

// Atualizar estado da viagem
router.patch('/:id/status', authenticate, async (req, res) => {
  try {
    const supabase = res.locals.supabase;
    const userId = res.locals.user.id;
    const { status } = req.body;

    const allowedStatuses = [
      'accepted',
      'in_progress',
      'completed',
      'cancelled',
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        error: 'Estado inválido.',
      });
    }

    const { data, error } = await supabase
      .from('trips')
      .update({ status })
      .eq('id', req.params.id)
      .eq('driver_id', userId)
      .select()
      .maybeSingle();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    if (!data) {
      return res.status(404).json({
        error: 'Viagem não encontrada ou não pertence ao motorista.',
      });
    }

    return res.json({
      message: 'Estado atualizado.',
      trip: data,
    });
  } catch {
    return res.status(500).json({
      error: 'Erro ao atualizar viagem.',
    });
  }
});

export default router;
