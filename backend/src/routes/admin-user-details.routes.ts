
import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { roleMiddleware } from '../middlewares/role.middleware';

const router = Router();

router.get(
  '/details/:id',
  authMiddleware,
  roleMiddleware('admin'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const supabase = res.locals.supabase;

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name, phone, role, created_at')
        .eq('id', id)
        .maybeSingle();

      if (profileError) {
        return res.status(500).json({
          success: false,
          message: 'Erro ao consultar o utilizador.'
        });
      }

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: 'Utilizador não encontrado.'
        });
      }

      let driverDetails = null;

      if (profile.role === 'driver') {
        const { data, error } = await supabase
          .from('driver_profiles')
          .select('license_number, verification_status')
          .eq('id', id)
          .maybeSingle();

        if (error) {
          return res.status(500).json({
            success: false,
            message: 'Erro ao consultar os dados do motorista.'
          });
        }

        driverDetails = data;
      }

      return res.json({
        success: true,
        user: {
          ...profile,
          driver_details: driverDetails
        }
      });
    } catch {
      return res.status(500).json({
        success: false,
        message: 'Erro interno ao consultar o utilizador.'
      });
    }
  }
);

export default router;
