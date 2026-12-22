
import { Router, Request, Response } from 'express';
import { getSupabaseClient } from '../config/supabase';

const router = Router();

// CONSULTAR PERFIL DO UTILIZADOR AUTENTICADO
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

    // Validar a sessão do utilizador
    const publicClient = getSupabaseClient();
    const { data: authData, error: authError } =
      await publicClient.auth.getUser(token);

    if (authError || !authData.user) {
      return res.status(401).json({
        success: false,
        message: 'Sessão inválida ou expirada.'
      });
    }

    // Consultar a base de dados com o token do utilizador
    const supabase = getSupabaseClient(token);

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, full_name, phone, role, created_at')
      .eq('id', authData.user.id)
      .single();

    if (profileError || !profile) {
      return res.status(404).json({
        success: false,
        message: 'Perfil não encontrado.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Perfil consultado com sucesso.',
      profile
    });

  } catch (error) {
    console.error('Erro ao consultar perfil:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível consultar o perfil.'
    });
  }
});

export default router;
