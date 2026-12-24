
import { Router } from 'express';
import { getSupabaseClient } from '../config/supabase';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const user = (req as any).user;
    const accessToken = req.headers.authorization?.replace('Bearer ', '');

    if (!accessToken) {
      return res.status(401).json({ error: 'Token não encontrado.' });
    }

    const supabase = getSupabaseClient(accessToken);

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.json(data);
  } catch {
    return res.status(500).json({
      error: 'Erro ao carregar notificações.',
    });
  }
});

router.patch('/:id/read', authenticate, async (req, res) => {
  try {
    const user = (req as any).user;
    const accessToken = req.headers.authorization?.replace('Bearer ', '');

    if (!accessToken) {
      return res.status(401).json({ error: 'Token não encontrado.' });
    }

    const supabase = getSupabaseClient(accessToken);

    const { data, error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', req.params.id)
      .eq('user_id', user.id)
      .select()
      .maybeSingle();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    if (!data) {
      return res.status(404).json({
        error: 'Notificação não encontrada.',
      });
    }

    return res.json(data);
  } catch {
    return res.status(500).json({
      error: 'Erro ao atualizar notificação.',
    });
  }
});

export default router;
