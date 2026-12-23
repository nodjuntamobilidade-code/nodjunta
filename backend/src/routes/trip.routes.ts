
import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { roleMiddleware } from '../middlewares/role.middleware';

const router = Router();

// CONSULTAR VIAGENS DISPONÍVEIS PARA MOTORISTAS
router.get(
  '/available',
  authMiddleware,
  roleMiddleware('driver'),
  async (_req, res) => {
    try {
      const supabase = res.locals.supabase;
      const user = res.locals.user;

      const { data: driver, error: driverError } = await supabase
        .from('driver_profiles')
        .select('verification_status')
        .eq('id', user.id)
        .maybeSingle();

      if (driverError) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao verificar o registo do motorista.'
        });
      }

      if (!driver || driver.verification_status !== 'approved') {
        return res.status(403).json({
          success: false,
          message: 'Apenas motoristas aprovados podem consultar viagens.'
        });
      }

      const { data, error } = await supabase
        .from('trips')
        .select(`
          id,
          pickup_address,
          destination_address,
          estimated_price,
          status,
          created_at
        `)
        .eq('status', 'requested')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao consultar viagens:', error);

        return res.status(500).json({
          success: false,
          message: 'Não foi possível consultar as viagens.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Viagens disponíveis consultadas.',
        trips: data
      });

    } catch (error) {
      console.error('Erro ao consultar viagens:', error);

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
        console.error('Erro ao criar viagem:', error);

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
      console.error('Erro ao criar viagem:', error);

      return res.status(500).json({
        success: false,
        message: 'Erro interno ao criar a viagem.'
      });
    }
  }
);

// CONSULTAR HISTÓRICO DO PASSAGEIRO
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
        console.error('Erro ao consultar histórico:', error);

        return res.status(500).json({
          success: false,
          message: 'Não foi possível consultar o histórico de viagens.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Histórico de viagens consultado.',
        total: data.length,
        trips: data
      });

    } catch (error) {
      console.error('Erro ao consultar histórico:', error);

      return res.status(500).json({
        success: false,
        message: 'Erro interno ao consultar o histórico.'
      });
    }
  }
);

// CONSULTAR HISTÓRICO DO MOTORISTA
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
        console.error('Erro ao consultar histórico do motorista:', error);

        return res.status(500).json({
          success: false,
          message: 'Não foi possível consultar o histórico do motorista.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Histórico do motorista consultado.',
        total: data.length,
        trips: data
      });

    } catch (error) {
      console.error('Erro ao consultar histórico do motorista:', error);

      return res.status(500).json({
        success: false,
        message: 'Erro interno ao consultar o histórico do motorista.'
      });
    }
  }
);

export default router;
