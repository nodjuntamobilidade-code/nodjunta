
import { Request, Response, NextFunction } from 'express';
import { getSupabaseClient } from '../config/supabase';

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'Token não encontrado.' });
    }
    const supabase = getSupabaseClient(token);
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      return res.status(401).json({ error: 'Sessão inválida.' });
    }
    res.locals.user = data.user;
    res.locals.supabase = supabase;
    next();
  } catch {
    return res.status(401).json({ error: 'Não autorizado.' });
  }
}

export const requireAuth = authenticate;

// As rotas administrativas importam este nome.
export const authMiddleware = authenticate;
