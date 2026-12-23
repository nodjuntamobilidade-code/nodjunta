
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

    const authenticatedClient = getSupabaseClient(token);

    const { data: profile, error: profileError } =
      await authenticatedClient
        .from('profiles')
        .select('id, role, is_active')
        .eq('id', data.user.id)
        .maybeSingle();

    if (profileError || !profile) {
      res.status(403).json({
        success: false,
        message: 'Não foi possível verificar o perfil da conta.'
      });
      return;
    }

    if (profile.is_active !== true) {
      res.status(403).json({
        success: false,
        message: 'A tua conta está desativada. Contacta o administrador.'
      });
      return;
    }

    res.locals.user = data.user;
    res.locals.userRole = profile.role;
    res.locals.supabase = authenticatedClient;

    next();

  } catch (error) {
    console.error('Erro na autenticação:', error);

    res.status(500).json({
      success: false,
      message: 'Erro ao verificar a autenticação.'
    });
  }
}

export const authMiddleware = requireAuth;
