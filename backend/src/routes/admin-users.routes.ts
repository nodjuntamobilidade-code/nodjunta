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
        .from('profiles')
        .select('id, full_name, phone, role, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        return res.status(500).json({
          success: false,
          message: 'Não foi possível consultar os utilizadores.'
        });
      }

      return res.json({
        success: true,
        users: data
      });
    } catch {
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao consultar utilizadores.'
      });
    }
  }
);

export default router;
