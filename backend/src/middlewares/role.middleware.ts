
import { Request, Response, NextFunction } from 'express';

export type UserRole = 'passenger' | 'driver' | 'admin';

export function requireRole(...allowedRoles: UserRole[]) {
  return (
    _req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    try {
      const user = res.locals.user;
      const userRole = res.locals.userRole;

      if (!user) {
        res.status(401).json({
          success: false,
          message: 'Autenticação necessária.'
        });
        return;
      }

      if (!userRole || !allowedRoles.includes(userRole as UserRole)) {
        res.status(403).json({
          success: false,
          message: 'Não tens autorização para realizar esta operação.'
        });
        return;
      }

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

// Compatibilidade com as rotas existentes
export const roleMiddleware = requireRole;
