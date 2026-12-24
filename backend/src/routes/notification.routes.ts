
import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// CONSULTAR NOTIFICAÇÕES DO UTILIZADOR
router.get(
  '/my-notifications',
  authMiddleware,
  async (_req, res) => {
    try {
      const supabase = res.locals.supabase;
      const user = res.locals.user;

      const { data, error } = await supabase
        .from('notifications')
        .select(`
          id,
          title,
          message,
          type,
          is_read,
          trip_id,
          created_at
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao consultar notificações:', error);

        return res.status(500).json({
          success: false,
          message: 'Não foi possível consultar as notificações.'
        });
      }

      const notifications = data ?? [];

      const unreadCount = notifications.filter(
        (notification: { is_read: boolean }) =>
          notification.is_read === false
      ).length;

      return res.status(200).json({
        success: true,
        message: 'Notificações consultadas com sucesso.',
        total: notifications.length,
        unread_count: unreadCount,
        notifications
      });

    } catch (error) {
      console.error('Erro ao consultar notificações:', error);

      return res.status(500).json({
        success: false,
        message: 'Erro interno ao consultar notificações.'
      });
    }
  }
);

// MARCAR UMA NOTIFICAÇÃO COMO LIDA
router.patch(
  '/:id/read',
  authMiddleware,
  async (req, res) => {
    try {
      const supabase = res.locals.supabase;
      const user = res.locals.user;

      const { data, error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', req.params.id)
        .eq('user_id', user.id)
        .select('id, is_read')
        .maybeSingle();

      if (error) {
        console.error('Erro ao atualizar notificação:', error);

        return res.status(500).json({
          success: false,
          message: 'Não foi possível atualizar a notificação.'
        });
      }

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Notificação não encontrada.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Notificação marcada como lida.',
        notification: data
      });

    } catch (error) {
      console.error('Erro ao atualizar notificação:', error);

      return res.status(500).json({
        success: false,
        message: 'Erro interno ao atualizar notificação.'
      });
    }
  }
);

// MARCAR TODAS AS NOTIFICAÇÕES COMO LIDAS
router.patch(
  '/mark-all-read',
  authMiddleware,
  async (_req, res) => {
    try {
      const supabase = res.locals.supabase;
      const user = res.locals.user;

      const { data, error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false)
        .select('id');

      if (error) {
        console.error('Erro ao marcar notificações:', error);

        return res.status(500).json({
          success: false,
          message: 'Não foi possível atualizar as notificações.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Notificações marcadas como lidas.',
        updated_count: (data ?? []).length
      });

    } catch (error) {
      console.error('Erro ao atualizar notificações:', error);

      return res.status(500).json({
        success: false,
        message: 'Erro interno ao atualizar notificações.'
      });
    }
  }
);

export default router;
