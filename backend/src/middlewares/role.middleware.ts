import { Request, Response, NextFunction } from 'express';

export type UserRole = 'passenger' | 'driver' | 'admin';

export function requireRole(...allowedRoles: UserRole[]) {
  return (
    _req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const user = res.locals.user;

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Autenticação necessária.'
      });
      return;
    }

    const role = user.user_metadata?.role;

    if (!allowedRoles.includes(role)) {
      res.status(403).json({
        success: false,
        message: 'Não tens autorização para realizar esta operação.'
      });
      return;
    }

    next();
  };
}
