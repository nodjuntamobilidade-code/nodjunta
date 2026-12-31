
import { Request, Response, NextFunction } from 'express';

export function roleMiddleware(...allowedRoles: string[]) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = res.locals.user;
      const supabase = res.locals.supabase;

      if (!user || !supabase) {
        res.status(401).json({
          success: false,
          message: 'Não autorizado.'
        });
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('role, is_active')
        .eq('id', user.id)
        .maybeSingle();

      if (error || !data) {
        res.status(403).json({
          success: false,
          message: 'Não foi possível verificar as permissões.'
        });
        return;
      }

      if (data.is_active === false) {
        res.status(403).json({
          success: false,
          message: 'Conta desativada.'
        });
        return;
      }

      if (!allowedRoles.includes(data.role)) {
        res.status(403).json({
          success: false,
          message: 'Acesso negado. Não tens permissão.'
        });
        return;
      }

      res.locals.userRole = data.role;

      next();

    } catch (error) {
      console.error('Erro ao verificar permissões:', error);

      res.status(500).json({
        success: false,
        message: 'Erro ao verificar permissão.'
      });
    }
  };
}
