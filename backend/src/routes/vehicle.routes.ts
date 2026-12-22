
import { Router, Request, Response } from 'express';
import { getSupabaseClient } from '../config/supabase';

const router = Router();

async function authenticate(token: string) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return null;
  }

  return data.user;
}

async function getApprovedDriver(token: string, userId: string) {
  const supabase = getSupabaseClient(token);

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single();

  if (profile?.role !== 'driver') {
    return null;
  }

  const { data: driver } = await supabase
    .from('driver_profiles')
    .select('verification_status')
    .eq('id', userId)
    .single();

  if (driver?.verification_status !== 'approved') {
    return null;
  }

  return supabase;
}

// REGISTAR VEÍCULO
router.post('/', async (req: Request, res: Response) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação necessária.'
      });
    }

    const token = authorization.substring(7);
    const user = await authenticate(token);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Sessão inválida.'
      });
    }

    const supabase = await getApprovedDriver(token, user.id);

    if (!supabase) {
      return res.status(403).json({
        success: false,
        message: 'Apenas motoristas aprovados podem registar veículos.'
      });
    }

    const {
      brand,
      model,
      plate_number,
      color,
      seats
    } = req.body;

    if (
      typeof brand !== 'string' ||
      typeof model !== 'string' ||
      typeof plate_number !== 'string' ||
      !brand.trim() ||
      !model.trim() ||
      !plate_number.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Marca, modelo e matrícula são obrigatórios.'
      });
    }

    if (
      seats !== undefined &&
      (!Number.isInteger(seats) || seats <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'O número de lugares deve ser um inteiro positivo.'
      });
    }

    const { data, error } = await supabase
      .from('vehicles')
      .insert({
        driver_id: user.id,
        brand: brand.trim(),
        model: model.trim(),
        plate_number: plate_number.trim().toUpperCase(),
        color: typeof color === 'string' ? color.trim() : null,
        seats: seats ?? 4,
        is_active: false
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'Esta matrícula já está registada.'
        });
      }

      throw error;
    }

    return res.status(201).json({
      success: true,
      message: 'Veículo registado com sucesso.',
      vehicle: data
    });

  } catch (error) {
    console.error('Erro ao registar veículo:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível registar o veículo.'
    });
  }
});

// CONSULTAR VEÍCULOS DO MOTORISTA
router.get('/my-vehicles', async (req: Request, res: Response) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação necessária.'
      });
    }

    const token = authorization.substring(7);
    const user = await authenticate(token);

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
        message: 'Esta área é exclusiva para motoristas.'
      });
    }

    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .eq('driver_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return res.status(200).json({
      success: true,
      message: 'Veículos consultados com sucesso.',
      vehicles: data
    });

  } catch (error) {
    console.error('Erro ao consultar veículos:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível consultar os veículos.'
    });
  }
});

// ATIVAR OU DESATIVAR VEÍCULO
router.patch('/:id/availability', async (req: Request, res: Response) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação necessária.'
      });
    }

    const token = authorization.substring(7);
    const user = await authenticate(token);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Sessão inválida.'
      });
    }

    const { is_active } = req.body;

    if (typeof is_active !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'O campo is_active deve ser verdadeiro ou falso.'
      });
    }

    const supabase = getSupabaseClient(token);

    if (is_active) {
      const approvedSupabase = await getApprovedDriver(token, user.id);

      if (!approvedSupabase) {
        return res.status(403).json({
          success: false,
          message: 'Apenas motoristas aprovados podem ativar veículos.'
        });
      }
    } else {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profile?.role !== 'driver') {
        return res.status(403).json({
          success: false,
          message: 'Apenas motoristas podem alterar os seus veículos.'
        });
      }
    }

    const { data, error } = await supabase
      .from('vehicles')
      .update({ is_active })
      .eq('id', req.params.id)
      .eq('driver_id', user.id)
      .select()
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Veículo não encontrado.'
      });
    }

    return res.status(200).json({
      success: true,
      message: is_active
        ? 'Veículo ativado com sucesso.'
        : 'Veículo desativado com sucesso.',
      vehicle: data
    });

  } catch (error) {
    console.error('Erro ao alterar veículo:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível alterar o estado do veículo.'
    });
  }
});

export default router;
