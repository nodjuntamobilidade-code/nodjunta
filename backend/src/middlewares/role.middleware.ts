import { Request, Response, NextFunction } from 'express';

export function roleMiddleware(...allowedRoles: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = res.locals.user;
      const supabase = res.locals.supabase;

      if (!user) {
        return res.status(401).json({ success: false, message: 'Não autorizado.' });
      }

      // Tenta buscar o role na tabela profiles
      let role = user.user_metadata?.role;

      if (supabase) {
        const { data } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle();
        if (data?.role) role = data.role;
      }

      if (!role || !allowedRoles.includes(role)) {
        return res.status(403).json({ success: false, message: 'Acesso negado. Precisas de ser admin.' });
      }

      next();
    } catch {
      return res.status(500).json({ success: false, message: 'Erro ao verificar permissão.' });
    }
  };
}
