import { Router, Request, Response } from 'express';
import { getSupabaseClient } from '../config/supabase';

const router = Router();

// LISTAR MOTORISTAS PENDENTES
router.get('/drivers/pending', async (req: Request, res: Response) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação necessária.'
      });
    }

    const token = authorization.substring(7);
    const publicClient = getSupabaseClient();

    const { data: authData, error: authError } =
      await publicClient.auth.getUser(token);

    if (authError || !authData.user) {
      return res.status(401).json({
        success: false,
        message: 'Sessão inválida ou expirada.'
      });
    }

    const supabase = getSupabaseClient(token);

    const { data: admin, error: adminError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', authData.user.id)
      .single();

    if (adminError || admin?.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Apenas administradores podem realizar esta operação.'
      });
    }

    const { data, error } = await supabase
      .from('driver_profiles')
      .select(`
        id,
        license_number,
        verification_status,
        created_at
      `)
      .eq('verification_status', 'pending')
      .order('created_at', { ascending: true });

    if (error) {
      throw error;
    }

    return res.status(200).json({
      success: true,
      drivers: data
    });

  } catch (error) {
    console.error('Erro ao listar motoristas:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível listar os motoristas.'
    });
  }
});

// APROVAR OU REJEITAR MOTORISTA
router.patch('/drivers/:id/verification', async (req: Request, res: Response) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação necessária.'
      });
    }

    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Estado inválido.'
      });
    }

    const token = authorization.substring(7);
    const publicClient = getSupabaseClient();

    const { data: authData, error: authError } =
      await publicClient.auth.getUser(token);

    if (authError || !authData.user) {
      return res.status(401).json({
        success: false,
        message: 'Sessão inválida ou expirada.'
      });
    }

    const supabase = getSupabaseClient(token);

    const { data: admin, error: adminError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', authData.user.id)
      .single();

    if (adminError || admin?.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Apenas administradores podem realizar esta operação.'
      });
    }

    const { data, error } = await supabase
      .from('driver_profiles')
      .update({ verification_status: status })
      .eq('id', req.params.id)
      .eq('verification_status', 'pending')
      .select('id, verification_status')
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Motorista pendente não encontrado.'
      });
    }

    return res.status(200).json({
      success: true,
      message: status === 'approved'
        ? 'Motorista aprovado com sucesso.'
        : 'Motorista rejeitado.',
      driver: data
    });

  } catch (error) {
    console.error('Erro na verificação do motorista:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível atualizar o estado do motorista.'
    });
  }
});

export default router;
