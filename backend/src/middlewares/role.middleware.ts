import { Request, Response, NextFunction } from 'express';

export type UserRole = 'passenger' | 'driver' | 'admin';

export function requireRole(...allowedRoles: UserRole[]) {
  return async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = res.locals.user;
      const supabase = res.locals.supabase;

      if (!user || !supabase) {
        res.status(401).json({
          success: false,
          message: 'Autenticação necessária.'
        });
        return;
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (error || !profile) {
        res.status(403).json({
          success: false,
          message: 'Perfil não encontrado ou sem autorização.'
        });
        return;
      }

      if (!allowedRoles.includes(profile.role as UserRole)) {
        res.status(403).json({
          success: false,
          message: 'Não tens autorização para realizar esta operação.'
        });
        return;
      }

      res.locals.userRole = profile.role;
      next();

    } catch (error) {
      console.error('Erro ao verificar permissões:', error);

      res.status(500).json({
        success: false,
        message: 'Erro ao verificar as permissões.'
      });
    }
  };
}
