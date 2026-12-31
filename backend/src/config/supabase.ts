
import {
  createClient,
  SupabaseClient
} from '@supabase/supabase-js';

let supabaseClient: SupabaseClient | null = null;

export function getSupabaseClient(
  accessToken?: string
): SupabaseClient {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Configuração do Supabase não encontrada. Verifica o ficheiro .env.'
    );
  }

  // Cliente autenticado: utiliza o token do utilizador
  if (accessToken) {
    return createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      },
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
  }

  // Cliente público: utilizado no registo e início de sessão
  if (!supabaseClient) {
    supabaseClient = createClient(
      supabaseUrl,
      supabaseKey
    );
  }

  return supabaseClient;
}

let serviceClient: SupabaseClient | null = null;

/**
 * Cliente com a chave de serviço.
 *
 * Utiliza-se apenas em operações do próprio servidor que o utilizador não pode
 * autorizar diretamente (criar notificações para outra pessoa, por exemplo).
 * Se a chave não estiver configurada, devolve null e o chamador decide.
 */
export function getServiceClient(): SupabaseClient | null {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return null;
  }

  if (!serviceClient) {
    serviceClient = createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
  }

  return serviceClient;
}
