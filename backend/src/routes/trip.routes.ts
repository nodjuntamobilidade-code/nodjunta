
import { Router, Request, Response } from 'express';
import { getSupabaseClient } from '../config/supabase';

const router = Router();

async function getAuthenticatedUser(token: string) {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return null;
  }

  return data.user;
}

// CONSULTAR VIAGENS DISPONÍVEIS PARA MOTORISTAS
router.get('/available', async (req: Request, res: Response) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação necessária.'
      });
    }

    const token = authorization.substring(7);
    const user = await getAuthenticatedUser(token);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Sessão inválida ou expirada.'
      });
    }

    const supabase = getSupabaseClient(token);

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'driver') {
      return res.status(403).json({
        success: false,
        message: 'Apenas motoristas podem consultar viagens disponíveis.'
      });
    }

    const { data, error } = await supabase
      .from('trips')
      .select('id, pickup_address, destination_address, estimated_price, status, created_at')
      .eq('status', 'requested')
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return res.status(200).json({
      success: true,
      message: 'Viagens disponíveis consultadas.',
      trips: data
    });

  } catch (error) {
    console.error('Erro ao consultar viagens:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível consultar as viagens.'
    });
  }
});

// CRIAR SOLICITAÇÃO DE VIAGEM
router.post('/', async (req: Request, res: Response) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação necessária.'
      });
    }

    const token = authorization.substring(7);
    const user = await getAuthenticatedUser(token);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Sessão inválida ou expirada.'
      });
    }

    const {
      pickup_address,
      destination_address,
      estimated_price
    } = req.body;

    if (
      typeof pickup_address !== 'string' ||
      typeof destination_address !== 'string' ||
      !pickup_address.trim() ||
      !destination_address.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Local de partida e destino são obrigatórios.'
      });
    }

    if (
      estimated_price !== undefined &&
      (
        typeof estimated_price !== 'number' ||
        !Number.isFinite(estimated_price) ||
        estimated_price <= 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'O preço estimado deve ser um número positivo.'
      });
    }

    const supabase = getSupabaseClient(token);

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || profile?.role !== 'passenger') {
      return res.status(403).json({
        success: false,
        message: 'Apenas passageiros podem solicitar viagens.'
      });
    }

    const { data, error } = await supabase
      .from('trips')
      .insert({
        passenger_id: user.id,
        pickup_address: pickup_address.trim(),
        destination_address: destination_address.trim(),
        estimated_price: estimated_price ?? null,
        status: 'requested'
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return res.status(201).json({
      success: true,
      message: 'Solicitação de viagem criada com sucesso.',
      trip: data
    });

  } catch (error) {
    console.error('Erro ao criar viagem:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível criar a solicitação de viagem.'
    });
  }
});

// CONSULTAR HISTÓRICO DO PASSAGEIRO
router.get('/my-trips', async (req: Request, res: Response) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação necessária.'
      });
    }

    const token = authorization.substring(7);
    const user = await getAuthenticatedUser(token);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Sessão inválida ou expirada.'
      });
    }

    const supabase = getSupabaseClient(token);

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'passenger') {
      return res.status(403).json({
        success: false,
        message: 'Esta área é exclusiva para passageiros.'
      });
    }

    const { data, error } = await supabase
      .from('trips')
      .select('*')
      .eq('passenger_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return res.status(200).json({
      success: true,
      message: 'Histórico de viagens consultado.',
      trips: data
    });

  } catch (error) {
    console.error('Erro ao consultar histórico:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível consultar o histórico de viagens.'
    });
  }
});

export default router;
