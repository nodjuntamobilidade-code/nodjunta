
import { Router } from 'express';
import { getSupabaseClient } from '../config/supabase';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/update', authenticate, async (req, res) => {
  try {
    const driverId = (req as any).user.id;
    const accessToken = req.headers.authorization?.replace('Bearer ', '');

    if (!accessToken) {
      return res.status(401).json({ error: 'Token não encontrado.' });
    }

    const supabase = getSupabaseClient(accessToken);
    const { latitude, longitude } = req.body;

    if (
      typeof latitude !== 'number' ||
      typeof longitude !== 'number' ||
      latitude < -90 || latitude > 90 ||
      longitude < -180 || longitude > 180
    ) {
      return res.status(400).json({ error: 'Coordenadas inválidas.' });
    }

    const { data: driver, error: driverError } = await supabase
      .from('drivers')
      .select('id, is_verified')
      .eq('id', driverId)
      .maybeSingle();

    if (driverError || !driver || !driver.is_verified) {
      return res.status(403).json({ error: 'Motorista não autorizado.' });
    }

    const { data, error } = await supabase
      .from('driver_locations')
      .upsert({
        driver_id: driverId,
        latitude,
        longitude,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'driver_id' })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.json({
      message: 'Localização atualizada.',
      location: data,
    });
  } catch {
    return res.status(500).json({
      error: 'Erro ao atualizar localização.',
    });
  }
});

router.get('/trip/:tripId', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const accessToken = req.headers.authorization?.replace('Bearer ', '');

    if (!accessToken) {
      return res.status(401).json({ error: 'Token não encontrado.' });
    }

    const supabase = getSupabaseClient(accessToken);

    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .select('id, passenger_id, driver_id')
      .eq('id', req.params.tripId)
      .maybeSingle();

    if (tripError || !trip) {
      return res.status(404).json({ error: 'Viagem não encontrada.' });
    }

    if (trip.passenger_id !== userId && trip.driver_id !== userId) {
      return res.status(403).json({
        error: 'Não tens autorização para consultar esta viagem.',
      });
    }

    if (!trip.driver_id) {
      return res.status(404).json({
        error: 'Ainda não existe motorista atribuído.',
      });
    }

    const { data, error } = await supabase
      .from('driver_locations')
      .select('*')
      .eq('driver_id', trip.driver_id)
      .maybeSingle();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.json({ location: data });
  } catch {
    return res.status(500).json({
      error: 'Erro ao consultar localização.',
    });
  }
});

export default router;
