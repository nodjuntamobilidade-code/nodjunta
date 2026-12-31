import { getServiceClient } from '../config/supabase';

export type NotifyType =
  | 'general'
  | 'trip_requested'
  | 'trip_accepted'
  | 'trip_started'
  | 'trip_completed'
  | 'trip_cancelled'
  | 'payment';

type NotifyInput = {
  userId: string;
  title: string;
  message: string;
  type: NotifyType;
  tripId?: string | null;
};

/**
 * Cria uma notificação para um utilizador.
 *
 * Uma notificação falhada nunca deve fazer falhar a operação de negócio
 * (aceitar uma viagem, por exemplo), por isso o erro é apenas registado.
 */
export async function notify({
  userId,
  title,
  message,
  type,
  tripId = null,
}: NotifyInput): Promise<void> {
  const supabase = getServiceClient();

  if (!supabase) {
    console.warn(
      'SUPABASE_SERVICE_ROLE_KEY não configurada: notificação não enviada.'
    );
    return;
  }

  const { error } = await supabase.from('notifications').insert({
    user_id: userId,
    trip_id: tripId,
    title,
    message,
    type,
  });

  if (error) {
    console.error('Erro ao criar notificação:', error.message);
  }
}
