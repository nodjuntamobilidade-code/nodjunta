
import { Router, Request, Response } from 'express';
import { getSupabaseClient } from '../config/supabase';

const router = Router();

// CONSULTAR PERFIL DO MOTORISTA AUTENTICADO
router.get('/me', async (req: Request, res: Response) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Token de autenticação não fornecido.'
      });
    }

    const token = authorization.substring(7);

    // Validar a sessão
    const publicClient = getSupabaseClient();

    const { data: authData, error: authError } =
      await publicClient.auth.getUser(token);

    if (authError || !authData.user) {
      return res.status(401).json({
        success: false,
        message: 'Sessão inválida ou expirada.'
      });
    }

    // Utilizar o token do utilizador nas consultas
    const supabase = getSupabaseClient(token);

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, full_name, phone, role')
      .eq('id', authData.user.id)
      .single();

    if (profileError || !profile) {
      return res.status(404).json({
        success: false,
        message: 'Perfil não encontrado.'
      });
    }

    if (profile.role !== 'driver') {
      return res.status(403).json({
        success: false,
        message: 'Esta conta não pertence a um motorista.'
      });
    }

    const { data: driver, error: driverError } = await supabase
      .from('driver_profiles')
      .select('id, license_number, verification_status')
      .eq('id', authData.user.id)
      .single();

    if (driverError || !driver) {
      return res.status(404).json({
        success: false,
        message: 'Dados do motorista não encontrados.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Dados do motorista consultados com sucesso.',
      driver: {
        ...profile,
        ...driver
      }
    });

  } catch (error) {
    console.error('Erro ao consultar motorista:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível consultar os dados do motorista.'
    });
  }
});

export default router;
