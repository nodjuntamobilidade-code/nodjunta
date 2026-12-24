
import { getSupabaseClient } from '../config/supabase';

type NotificationInput = {
  userId: string;
  tripId?: string;
  title: string;
  body: string;
};

export async function createNotification({
  userId,
  tripId,
  title,
  body,
}: NotificationInput) {
  // Este serviço deve ser chamado apenas pelo backend,
  // depois de validar a autorização para notificar o utilizador.
  const supabase = getSupabaseClient();

  const { data: notification, error } = await supabase
    .from('notifications')
    .insert({
      user_id: userId,
      trip_id: tripId ?? null,
      title,
      body,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const { data: tokens, error: tokenError } = await supabase
    .from('push_tokens')
    .select('token')
    .eq('user_id', userId);

  if (tokenError) {
    console.error('Erro ao consultar tokens:', tokenError.message);
    return notification;
  }

  if (!tokens?.length) {
    return notification;
  }

  const messages = tokens.map(({ token }) => ({
    to: token,
    sound: 'default',
    title,
    body,
    data: {
      notificationId: notification.id,
      tripId: tripId ?? null,
    },
  }));

  try {
    const response = await fetch(
      'https://exp.host/--/api/v2/push/send',
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          ...(process.env.EXPO_ACCESS_TOKEN
            ? {
                Authorization: `Bearer ${process.env.EXPO_ACCESS_TOKEN}`,
              }
            : {}),
        },
        body: JSON.stringify(messages),
      }
    );

    if (!response.ok) {
      console.error('Falha no envio push:', response.status);
    } else {
      const result = await response.json() as {
        data?: Array<{
          status?: string;
          message?: string;
        }>;
      };

      if (Array.isArray(result.data)) {
        for (const ticket of result.data) {
          if (ticket.status === 'error') {
            console.error('Erro push:', ticket.message);
          }
        }
      }
    }
  } catch (error) {
    console.error('Erro no serviço push:', error);
  }

  return notification;
}
