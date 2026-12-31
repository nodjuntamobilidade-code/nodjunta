
import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { roleMiddleware } from '../middlewares/role.middleware';

const router = Router();

// LISTAR MOTORISTAS PENDENTES
router.get(
  '/drivers/pending',
  authMiddleware,
  roleMiddleware('admin'),
  async (_req, res) => {
    try {
      const supabase = res.locals.supabase;

      const { data, error } = await supabase
        .from('driver_profiles')
        .select(`
          id,
          license_number,
          verification_status,
          created_at
        `)
        .eq('verification_status', 'pending')
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Erro ao listar motoristas:', error);

        return res.status(500).json({
          success: false,
          message: 'Não foi possível listar os motoristas.'
        });
      }

      return res.status(200).json({
        success: true,
        total: data.length,
        drivers: data
      });

    } catch (error) {
      console.error('Erro ao listar motoristas:', error);

      return res.status(500).json({
        success: false,
        message: 'Erro interno ao listar os motoristas.'
      });
    }
  }
);

// APROVAR OU REJEITAR MOTORISTA
router.patch(
  '/drivers/:id/verification',
  authMiddleware,
  roleMiddleware('admin'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const supabase = res.locals.supabase;
      const admin = res.locals.user;

      if (status !== 'approved' && status !== 'rejected') {
        return res.status(400).json({
          success: false,
          message: 'Estado inválido. Utiliza approved ou rejected.'
        });
      }

      // Confirmar que o motorista existe e está pendente
      const { data: targetDriver, error: findError } = await supabase
        .from('driver_profiles')
        .select('id, verification_status')
        .eq('id', id)
        .maybeSingle();

      if (findError) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao consultar o motorista.'
        });
      }

      if (!targetDriver || targetDriver.verification_status !== 'pending') {
        return res.status(404).json({
          success: false,
          message: 'Motorista pendente não encontrado.'
        });
      }

      // Atualizar estado de verificação
      const { data, error } = await supabase
        .from('driver_profiles')
        .update({ verification_status: status })
        .eq('id', id)
        .eq('verification_status', 'pending')
        .select('id, verification_status')
        .maybeSingle();

      if (error) {
        console.error('Erro ao atualizar motorista:', error);

        return res.status(500).json({
          success: false,
          message: 'Não foi possível atualizar o estado do motorista.'
        });
      }

      if (!data) {
        return res.status(409).json({
          success: false,
          message: 'O estado do motorista já foi alterado.'
        });
      }

      // Registar a decisão administrativa
      const { error: logError } = await supabase
        .from('admin_logs')
        .insert({
          admin_id: admin.id,
          action: status === 'approved'
            ? 'driver_approved'
            : 'driver_rejected',
          target_user_id: id,
          description: status === 'approved'
            ? 'Administrador aprovou o motorista.'
            : 'Administrador rejeitou o motorista.'
        });

      if (logError) {
        console.error('Erro ao guardar histórico:', logError);

        return res.status(200).json({
          success: true,
          message: status === 'approved'
            ? 'Motorista aprovado, mas o histórico não foi guardado.'
            : 'Motorista rejeitado, mas o histórico não foi guardado.',
          audit_log_recorded: false,
          driver: data
        });
      }

      return res.status(200).json({
        success: true,
        message: status === 'approved'
          ? 'Motorista aprovado com sucesso.'
          : 'Motorista rejeitado com sucesso.',
        audit_log_recorded: true,
        driver: data
      });

    } catch (error) {
      console.error('Erro na verificação do motorista:', error);

      return res.status(500).json({
        success: false,
        message: 'Erro interno ao verificar o motorista.'
      });
    }
  }
);

// LISTAR TODOS OS MOTORISTAS
router.get(
  '/drivers',
  authMiddleware,
  roleMiddleware('admin'),
  async (_req, res) => {
    try {
      const supabase = res.locals.supabase;

      const { data, error } = await supabase
        .from('driver_profiles')
        .select(`
          id,
          license_number,
          verification_status,
          is_online,
          created_at,
          profiles ( full_name, phone, is_active )
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao listar motoristas:', error);
        return res.status(500).json({
          success: false,
          message: 'Não foi possível listar os motoristas.'
        });
      }

      return res.json({ success: true, drivers: data });
    } catch {
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao listar os motoristas.'
      });
    }
  }
);

// LISTAR TODAS AS VIAGENS
router.get(
  '/trips',
  authMiddleware,
  roleMiddleware('admin'),
  async (_req, res) => {
    try {
      const supabase = res.locals.supabase;

      const { data, error } = await supabase
        .from('trips')
        .select(`
          id,
          pickup_address,
          destination_address,
          status,
          estimated_price,
          final_price,
          created_at,
          passenger:profiles!trips_passenger_id_fkey ( full_name, phone ),
          driver:driver_profiles!trips_driver_id_fkey (
            profiles ( full_name, phone )
          )
        `)
        .order('created_at', { ascending: false })
        .limit(200);

      if (error) {
        console.error('Erro ao listar viagens:', error);
        return res.status(500).json({
          success: false,
          message: 'Não foi possível listar as viagens.'
        });
      }

      return res.json({ success: true, trips: data });
    } catch {
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao listar as viagens.'
      });
    }
  }
);

// LISTAR PAGAMENTOS
router.get(
  '/payments',
  authMiddleware,
  roleMiddleware('admin'),
  async (_req, res) => {
    try {
      const supabase = res.locals.supabase;

      const { data, error } = await supabase
        .from('payments')
        .select('id, trip_id, amount, currency, payment_method, status, created_at')
        .order('created_at', { ascending: false })
        .limit(200);

      if (error) {
        console.error('Erro ao listar pagamentos:', error);
        return res.status(500).json({
          success: false,
          message: 'Não foi possível listar os pagamentos.'
        });
      }

      return res.json({ success: true, payments: data });
    } catch {
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao listar os pagamentos.'
      });
    }
  }
);

export default router;
