
import { Router, Request, Response } from 'express';
import { getSupabaseClient } from '../config/supabase';

const router = Router();

// CONSULTAR PAGAMENTOS DO UTILIZADOR AUTENTICADO
router.get('/my-payments', async (req: Request, res: Response) => {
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

    const { data, error } = await supabase
      .from('payments')
      .select(`
        id,
        trip_id,
        amount,
        currency,
        payment_method,
        status,
        created_at
      `)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return res.status(200).json({
      success: true,
      message: 'Pagamentos consultados com sucesso.',
      payments: data
    });

  } catch (error) {
    console.error('Erro ao consultar pagamentos:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível consultar os pagamentos.'
    });
  }
});

// CONSULTAR PAGAMENTO DE UMA VIAGEM
router.get('/trip/:tripId', async (req: Request, res: Response) => {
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

    if (errorOrInvalid(authError, authData.user)) {
      return res.status(401).json({
        success: false,
        message: 'Sessão inválida ou expirada.'
      });
    }

    const supabase = getSupabaseClient(token);

    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('trip_id', req.params.tripId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Pagamento não encontrado.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Pagamento consultado com sucesso.',
      payment: data
    });

  } catch (error) {
    console.error('Erro ao consultar pagamento:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível consultar o pagamento.'
    });
  }
});

function errorOrInvalid(
  error: unknown,
  user: { id: string } | null
): boolean {
  return Boolean(error || !user);
}

export default router;
