import { Router, Request, Response } from 'express';
import { getSupabaseClient } from '../config/supabase';

const router = Router();

// CONSULTAR NOTIFICAÇÕES DO UTILIZADOR
router.get('/my-notifications', async (req: Request, res: Response) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação necessária.'
      });
    }

    const token = authorization.substring(7);
    const publicClient = getSupabaseClient();

    const { data: authData, error: authError } =
      await publicClient.auth.getUser(token);

    if (authError || !authData.user) {
      return res.status(401).json({
        success: false,
        message: 'Sessão inválida ou expirada.'
      });
    }

    const supabase = getSupabaseClient(token);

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
      .eq('user_id', authData.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return res.status(200).json({
      success: true,
      message: 'Notificações consultadas com sucesso.',
      notifications: data
    });

  } catch (error) {
    console.error('Erro ao consultar notificações:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível consultar as notificações.'
    });
  }
});

// MARCAR UMA NOTIFICAÇÃO COMO LIDA
router.patch('/:id/read', async (req: Request, res: Response) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação necessária.'
      });
    }

    const token = authorization.substring(7);
    const publicClient = getSupabaseClient();

    const { data: authData, error: authError } =
      await publicClient.auth.getUser(token);

    if (authError || !authData.user) {
      return res.status(401).json({
        success: false,
        message: 'Sessão inválida ou expirada.'
      });
    }

    const supabase = getSupabaseClient(token);

    const { data, error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', req.params.id)
      .eq('user_id', authData.user.id)
      .select('id, is_read')
      .maybeSingle();

    if (error) {
      throw error;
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
      message: 'Não foi possível atualizar a notificação.'
    });
  }
});

export default router;
