
import { Router, Request, Response } from 'express';
import { getSupabaseClient } from '../config/supabase';

const router = Router();

async function getAuthenticatedUser(token: string) {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return null;
  }

  return data.user;
}

// CONSULTAR PERFIL DO MOTORISTA
router.get('/me', async (req: Request, res: Response) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação necessária.'
      });
    }

    const token = authorization.substring(7);
    const user = await getAuthenticatedUser(token);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Sessão inválida.'
      });
    }

    const supabase = getSupabaseClient(token);

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, full_name, phone, role')
      .eq('id', user.id)
      .single();

    if (!profile || profile.role !== 'driver') {
      return res.status(403).json({
        success: false,
        message: 'Esta conta não pertence a um motorista.'
      });
    }

    const { data: driver, error } = await supabase
      .from('driver_profiles')
      .select('id, license_number, verification_status')
      .eq('id', user.id)
      .single();

    if (error || !driver) {
      return res.status(404).json({
        success: false,
        message: 'Dados do motorista não encontrados.'
      });
    }

    return res.status(200).json({
      success: true,
      driver: {
        ...profile,
        ...driver
      }
    });

  } catch (error) {
    console.error('Erro ao consultar motorista:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível consultar os dados do motorista.'
    });
  }
});

// ACEITAR UMA VIAGEM
router.patch('/trips/:id/accept', async (req: Request, res: Response) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação necessária.'
      });
    }

    const token = authorization.substring(7);
    const user = await getAuthenticatedUser(token);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Sessão inválida.'
      });
    }

    const supabase = getSupabaseClient(token);

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'driver') {
      return res.status(403).json({
        success: false,
        message: 'Apenas motoristas podem aceitar viagens.'
      });
    }

    const { data: driver } = await supabase
      .from('driver_profiles')
      .select('verification_status')
      .eq('id', user.id)
      .single();

    if (driver?.verification_status !== 'approved') {
      return res.status(403).json({
        success: false,
        message: 'O motorista precisa de aprovação para aceitar viagens.'
      });
    }

    const tripId = req.params.id;

    const { data: trip, error } = await supabase
      .from('trips')
      .update({
        driver_id: user.id,
        status: 'accepted'
      })
      .eq('id', tripId)
      .eq('status', 'requested')
      .select()
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!trip) {
      return res.status(409).json({
        success: false,
        message: 'Esta viagem já foi aceite ou não está disponível.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Viagem aceite com sucesso.',
      trip
    });

  } catch (error) {
    console.error('Erro ao aceitar viagem:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível aceitar a viagem.'
    });
  }
});

export default router;
