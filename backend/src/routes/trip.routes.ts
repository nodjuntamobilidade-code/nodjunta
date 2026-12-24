import { Router } from 'express';
import type { SupabaseClient } from '@supabase/supabase-js';
import { authMiddleware } from '../middlewares/auth.middleware';
import { roleMiddleware } from '../middlewares/role.middleware';

const router = Router();

async function isApprovedDriver(
  supabase: SupabaseClient,
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from('driver_profiles')
    .select('verification_status')
    .eq('id', userId)
    .maybeSingle();

  return !error && data?.verification_status === 'approved';
}

// CONSULTAR VIAGENS DISPONÍVEIS
router.get(
  '/available',
  authMiddleware,
  roleMiddleware('driver'),
  async (_req, res) => {
    try {
      const supabase = res.locals.supabase;
      const user = res.locals.user;

      if (!(await isApprovedDriver(supabase, user.id))) {
        return res.status(403).json({
          success: false,
          message: 'Apenas motoristas aprovados podem consultar viagens.'
        });
      }

      const { data, error } = await supabase
        .from('trips')
        .select('id, pickup_address, destination_address, estimated_price, status, created_at')
        .eq('status', 'requested')
        .is('driver_id', null)
        .order('created_at', { ascending: false });

      if (error) {
        console.error(error);
        return res.status(500).json({
          success: false,
          message: 'Não foi possível consultar as viagens.'
        });
      }

      return res.status(200).json({
        success: true,
        trips: data
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao consultar viagens.'
      });
    }
  }
);

// CRIAR SOLICITAÇÃO DE VIAGEM
router.post(
  '/',
  authMiddleware,
  roleMiddleware('passenger'),
  async (req, res) => {
    try {
      const user = res.locals.user;
      const supabase = res.locals.supabase;

      const {
        pickup_address,
        destination_address,
        estimated_price
      } = req.body;

      if (
        typeof pickup_address !== 'string' ||
        typeof destination_address !== 'string' ||
        !pickup_address.trim() ||
        !destination_address.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Local de partida e destino são obrigatórios.'
        });
      }

      if (
        estimated_price !== undefined &&
        estimated_price !== null &&
        (
          typeof estimated_price !== 'number' ||
          !Number.isFinite(estimated_price) ||
          estimated_price <= 0
        )
      ) {
        return res.status(400).json({
          success: false,
          message: 'O preço estimado deve ser um número positivo.'
        });
      }

      const { data, error } = await supabase
        .from('trips')
        .insert({
          passenger_id: user.id,
          pickup_address: pickup_address.trim(),
          destination_address: destination_address.trim(),
          estimated_price: estimated_price ?? null,
          status: 'requested'
        })
        .select()
        .single();

      if (error) {
        console.error(error);
        return res.status(500).json({
          success: false,
          message: 'Não foi possível criar a solicitação de viagem.'
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Solicitação de viagem criada com sucesso.',
        trip: data
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao criar a viagem.'
      });
    }
  }
);

// HISTÓRICO DO PASSAGEIRO
router.get(
  '/my-trips',
  authMiddleware,
  roleMiddleware('passenger'),
  async (_req, res) => {
    try {
      const user = res.locals.user;
      const supabase = res.locals.supabase;

      const { data, error } = await supabase
        .from('trips')
        .select('*')
        .eq('passenger_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error(error);
        return res.status(500).json({
          success: false,
          message: 'Não foi possível consultar o histórico.'
        });
      }

      return res.status(200).json({
        success: true,
        total: data.length,
        trips: data
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao consultar o histórico.'
      });
    }
  }
);

// HISTÓRICO DO MOTORISTA
router.get(
  '/driver/my-trips',
  authMiddleware,
  roleMiddleware('driver'),
  async (_req, res) => {
    try {
      const user = res.locals.user;
      const supabase = res.locals.supabase;

      const { data, error } = await supabase
        .from('trips')
        .select('*')
        .eq('driver_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error(error);
        return res.status(500).json({
          success: false,
          message: 'Não foi possível consultar o histórico do motorista.'
        });
      }

      return res.status(200).json({
        success: true,
        total: data.length,
        trips: data
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao consultar o histórico.'
      });
    }
  }
);

// ACEITAR UMA VIAGEM
router.patch(
  '/:id/accept',
  authMiddleware,
  roleMiddleware('driver'),
  async (req, res) => {
    try {
      const user = res.locals.user;
      const supabase = res.locals.supabase;

      if (!(await isApprovedDriver(supabase, user.id))) {
        return res.status(403).json({
          success: false,
          message: 'Apenas motoristas aprovados podem aceitar viagens.'
        });
      }

      const { data, error } = await supabase
        .from('trips')
        .update({
          driver_id: user.id,
          status: 'accepted'
        })
        .eq('id', req.params.id)
        .eq('status', 'requested')
        .is('driver_id', null)
        .select('*')
        .maybeSingle();

      if (error) {
        console.error('Erro ao aceitar viagem:', error);
        return res.status(500).json({
          success: false,
          message: 'Não foi possível aceitar a viagem.'
        });
      }

      if (!data) {
        return res.status(409).json({
          success: false,
          message: 'Esta viagem já foi aceite ou não está disponível.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Viagem aceite com sucesso.',
        trip: data
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao aceitar a viagem.'
      });
    }
  }
);

// INICIAR UMA VIAGEM
router.patch(
  '/:id/start',
  authMiddleware,
  roleMiddleware('driver'),
  async (req, res) => {
    try {
      const user = res.locals.user;
      const supabase = res.locals.supabase;

      if (!(await isApprovedDriver(supabase, user.id))) {
        return res.status(403).json({
          success: false,
          message: 'Apenas motoristas aprovados podem iniciar viagens.'
        });
      }

      const { data, error } = await supabase
        .from('trips')
        .update({ status: 'in_progress' })
        .eq('id', req.params.id)
        .eq('driver_id', user.id)
        .eq('status', 'accepted')
        .select('*')
        .maybeSingle();

      if (error) {
        console.error('Erro ao iniciar viagem:', error);
        return res.status(500).json({
          success: false,
          message: 'Não foi possível iniciar a viagem.'
        });
      }

      if (!data) {
        return res.status(409).json({
          success: false,
          message: 'Viagem não encontrada ou não está aceite por este motorista.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Viagem iniciada com sucesso.',
        trip: data
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao iniciar a viagem.'
      });
    }
  }
);

// CONCLUIR UMA VIAGEM
router.patch(
  '/:id/complete',
  authMiddleware,
  roleMiddleware('driver'),
  async (req, res) => {
    try {
      const user = res.locals.user;
      const supabase = res.locals.supabase;

      if (!(await isApprovedDriver(supabase, user.id))) {
        return res.status(403).json({
          success: false,
          message: 'Apenas motoristas aprovados podem concluir viagens.'
        });
      }

      const { data, error } = await supabase
        .from('trips')
        .update({ status: 'completed' })
        .eq('id', req.params.id)
        .eq('driver_id', user.id)
        .eq('status', 'in_progress')
        .select('*')
        .maybeSingle();

      if (error) {
        console.error('Erro ao concluir viagem:', error);
        return res.status(500).json({
          success: false,
          message: 'Não foi possível concluir a viagem.'
        });
      }

      if (!data) {
        return res.status(409).json({
          success: false,
          message: 'Viagem não encontrada ou não está em andamento por este motorista.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Viagem concluída com sucesso.',
        trip: data
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao concluir a viagem.'
      });
    }
  }
);

// CANCELAR UMA VIAGEM
router.patch(
  '/:id/cancel',
  authMiddleware,
  roleMiddleware('passenger', 'driver'),
  async (req, res) => {
    try {
      const user = res.locals.user;
      const role = res.locals.userRole;
      const supabase = res.locals.supabase;

      let query = supabase
        .from('trips')
        .update({ status: 'cancelled' })
        .eq('id', req.params.id);

      if (role === 'passenger') {
        query = query
          .eq('passenger_id', user.id)
          .in('status', ['requested', 'accepted']);
      } else {
        if (!(await isApprovedDriver(supabase, user.id))) {
          return res.status(403).json({
            success: false,
            message: 'Motorista não aprovado.'
          });
        }

        query = query
          .eq('driver_id', user.id)
          .eq('status', 'accepted');
      }

      const { data, error } = await query
        .select('*')
        .maybeSingle();

      if (error) {
        console.error('Erro ao cancelar viagem:', error);
        return res.status(500).json({
          success: false,
          message: 'Não foi possível cancelar a viagem.'
        });
      }

      if (!data) {
        return res.status(409).json({
          success: false,
          message: 'Viagem indisponível para cancelamento.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Viagem cancelada com sucesso.',
        trip: data
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao cancelar a viagem.'
      });
    }
  }
);

export default router;
