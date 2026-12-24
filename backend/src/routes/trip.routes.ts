
import { Router } from 'express';
import { getSupabaseClient } from '../config/supabase';
import { authenticate } from '../middleware/auth';

const router = Router();

function getClient(req: any) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return null;
  return getSupabaseClient(token);
}

// Solicitar viagem
router.post('/', authenticate, async (req, res) => {
  try {
    const supabase = getClient(req);
    if (!supabase) return res.status(401).json({ error: 'Sessão inválida.' });

    const { origin, destination } = req.body;
    const passengerId = (req as any).user.id;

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

    if (error) return res.status(400).json({ error: error.message });

    return res.status(201).json({ trip: data });
  } catch {
    return res.status(500).json({ error: 'Erro ao solicitar viagem.' });
  }
});

// Consultar viagens do utilizador
router.get('/', authenticate, async (req, res) => {
  try {
    const supabase = getClient(req);
    if (!supabase) return res.status(401).json({ error: 'Sessão inválida.' });

    const userId = (req as any).user.id;

    const { data, error } = await supabase
      .from('trips')
      .select('*')
      .or(`passenger_id.eq.${userId},driver_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });

    return res.json({ trips: data ?? [] });
  } catch {
    return res.status(500).json({ error: 'Erro ao consultar viagens.' });
  }
});

// Aceitar viagem
router.patch('/:id/accept', authenticate, async (req, res) => {
  try {
    const supabase = getClient(req);
    if (!supabase) return res.status(401).json({ error: 'Sessão inválida.' });

    const driverId = (req as any).user.id;

    const { data: driver, error: driverError } = await supabase
      .from('drivers')
      .select('id, is_verified')
      .eq('id', driverId)
      .maybeSingle();

    if (driverError || !driver || !driver.is_verified) {
      return res.status(403).json({ error: 'Motorista não autorizado.' });
    }

    const { data, error } = await supabase
      .from('trips')
      .update({ driver_id: driverId, status: 'accepted' })
      .eq('id', req.params.id)
      .eq('status', 'pending')
      .is('driver_id', null)
      .select()
      .maybeSingle();

    if (error) return res.status(400).json({ error: error.message });

    if (!data) {
      return res.status(409).json({
        error: 'Esta viagem já foi aceite ou não está disponível.',
      });
    }

    return res.json({ message: 'Viagem aceite.', trip: data });
  } catch {
    return res.status(500).json({ error: 'Erro ao aceitar viagem.' });
  }
});

// Atualizar estado da viagem
router.patch('/:id/status', authenticate, async (req, res) => {
  try {
    const supabase = getClient(req);
    if (!supabase) return res.status(401).json({ error: 'Sessão inválida.' });

    const userId = (req as any).user.id;
    const { status } = req.body;

    const allowedStatuses = [
      'accepted',
      'in_progress',
      'completed',
      'cancelled',
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: 'Estado inválido.' });
    }

    const { data, error } = await supabase
      .from('trips')
      .update({ status })
      .eq('id', req.params.id)
      .eq('driver_id', userId)
      .select()
      .maybeSingle();

    if (error) return res.status(400).json({ error: error.message });

    if (!data) {
      return res.status(404).json({
        error: 'Viagem não encontrada ou não pertence ao motorista.',
      });
    }

    return res.json({ message: 'Estado atualizado.', trip: data });
  } catch {
    return res.status(500).json({ error: 'Erro ao atualizar viagem.' });
  }
});

export default router;
