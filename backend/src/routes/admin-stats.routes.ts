import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { roleMiddleware } from '../middlewares/role.middleware';

const router = Router();

router.get(
  '/',
  authMiddleware,
  roleMiddleware('admin'),
  async (_req, res) => {
    try {
      const supabase = res.locals.supabase;

      const [
        passengers,
        drivers,
        trips,
        vehicles,
        payments
      ] = await Promise.all([
        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('role', 'passenger'),

        supabase
          .from('driver_profiles')
          .select('*', { count: 'exact', head: true }),

        supabase
          .from('trips')
          .select('*', { count: 'exact', head: true }),

        supabase
          .from('vehicles')
          .select('*', { count: 'exact', head: true }),

        supabase
          .from('payments')
          .select('*', { count: 'exact', head: true })
      ]);

      const errors = [
        passengers.error,
        drivers.error,
        trips.error,
        vehicles.error,
        payments.error
      ].filter(Boolean);

      if (errors.length > 0) {
        return res.status(500).json({
          success: false,
          message: 'Não foi possível obter as estatísticas.'
        });
      }

      return res.json({
        success: true,
        statistics: {
          passengers: passengers.count ?? 0,
          drivers: drivers.count ?? 0,
          trips: trips.count ?? 0,
          vehicles: vehicles.count ?? 0,
          payments: payments.count ?? 0
        }
      });
    } catch {
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao consultar estatísticas.'
      });
    }
  }
);

export default router;
