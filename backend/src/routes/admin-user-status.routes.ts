
import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { roleMiddleware } from '../middlewares/role.middleware';

const router = Router();

router.patch(
  '/:id/status',
  authMiddleware,
  roleMiddleware('admin'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { is_active } = req.body;
      const supabase = res.locals.supabase;

      if (typeof is_active !== 'boolean') {
        return res.status(400).json({
          success: false,
          message: 'O campo is_active deve ser verdadeiro ou falso.'
        });
      }

      const { data: targetUser, error: findError } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('id', id)
        .maybeSingle();

      if (findError) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao consultar o utilizador.'
        });
      }

      if (!targetUser) {
        return res.status(404).json({
          success: false,
          message: 'Utilizador não encontrado.'
        });
      }

      if (targetUser.role === 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Não é permitido alterar o estado de uma conta administrativa.'
        });
      }

      const { data, error } = await supabase
        .from('profiles')
        .update({ is_active })
        .eq('id', id)
        .select('id, full_name, role, is_active')
        .single();

      if (error) {
        return res.status(500).json({
          success: false,
          message: 'Não foi possível alterar o estado do utilizador.'
        });
      }

      return res.json({
        success: true,
        message: is_active
          ? 'Utilizador ativado com sucesso.'
          : 'Utilizador desativado com sucesso.',
        user: data
      });
    } catch {
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao alterar o estado do utilizador.'
      });
    }
  }
);

export default router;
