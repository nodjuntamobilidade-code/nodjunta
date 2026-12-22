import { Request, Response, NextFunction } from 'express';
import { getSupabaseClient } from '../config/supabase';

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'Autenticação necessária.'
      });
      return;
    }

    const token = authorization.substring(7);

    const publicClient = getSupabaseClient();

    const { data, error } =
      await publicClient.auth.getUser(token);

    if (error || !data.user) {
      res.status(401).json({
        success: false,
        message: 'Sessão inválida ou expirada.'
      });
      return;
    }

    res.locals.user = data.user;
    res.locals.supabase = getSupabaseClient(token);

    next();

  } catch (error) {
    console.error('Erro na autenticação:', error);

    res.status(500).json({
      success: false,
      message: 'Erro ao verificar a autenticação.'
    });
  }
}
