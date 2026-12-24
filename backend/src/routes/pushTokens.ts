
import { Router } from 'express';
import { getSupabaseClient } from '../config/supabase';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, async (req, res) => {
  try {
    const user = (req as any).user;
    const accessToken = req.headers.authorization?.replace('Bearer ', '');

    if (!accessToken) {
      return res.status(401).json({ error: 'Sessão inválida.' });
    }

    const supabase = getSupabaseClient(accessToken);
    const { token } = req.body;

    if (
      typeof token !== 'string' ||
      !/^(Expo|Exponent)PushToken\[[^\]]+\]$/.test(token)
    ) {
      return res.status(400).json({ error: 'Token push inválido.' });
    }

    const { error } = await supabase
      .from('push_tokens')
      .upsert({
        user_id: user.id,
        token,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'token' });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.json({ success: true });
  } catch {
    return res.status(500).json({
      error: 'Erro ao registar token push.',
    });
  }
});

router.delete('/', authenticate, async (req, res) => {
  try {
    const user = (req as any).user;
    const accessToken = req.headers.authorization?.replace('Bearer ', '');

    if (!accessToken) {
      return res.status(401).json({ error: 'Sessão inválida.' });
    }

    const supabase = getSupabaseClient(accessToken);
    const { token } = req.body;

    if (typeof token !== 'string') {
      return res.status(400).json({ error: 'Token obrigatório.' });
    }

    const { error } = await supabase
      .from('push_tokens')
      .delete()
      .eq('user_id', user.id)
      .eq('token', token);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.json({ success: true });
  } catch {
    return res.status(500).json({
      error: 'Erro ao remover token push.',
    });
  }
});

export default router;
