
import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { roleMiddleware } from '../middlewares/role.middleware';

const router = Router();

router.get(
  '/',
  authMiddleware,
  roleMiddleware('admin'),
  async (_req, res) => {
    try {
      const supabase = res.locals.supabase;

      const { data, error } = await supabase
        .from('admin_logs')
        .select(`
          id,
          action,
          description,
          target_user_id,
          created_at,
          admin:profiles!admin_logs_admin_id_fkey (
            id,
            full_name
          ),
          target_user:profiles!admin_logs_target_user_id_fkey (
            id,
            full_name,
            role
          )
        `)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        console.error('Erro ao consultar histórico:', error);

        return res.status(500).json({
          success: false,
          message: 'Não foi possível consultar o histórico administrativo.'
        });
      }

      return res.json({
        success: true,
        total: data.length,
        logs: data
      });

    } catch (error) {
      console.error('Erro interno:', error);

      return res.status(500).json({
        success: false,
        message: 'Erro interno ao consultar o histórico administrativo.'
      });
    }
  }
);

export default router;
