
import { SupabaseClient } from "@supabase/supabase-js";

export interface NotificationInput {
  user_id: string;
  title: string;
  message: string;
  type: string;
  trip_id?: string;
}

export class NotificationService {
  constructor(private readonly supabase: SupabaseClient) {}

  async createNotification(input: NotificationInput) {
    const { data, error } = await this.supabase
      .from("notifications")
      .insert({
        user_id: input.user_id,
        title: input.title,
        message: input.message,
        type: input.type,
        trip_id: input.trip_id ?? null,
        is_read: false,
      })
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  async getUserNotifications(userId: string) {
    const { data, error } = await this.supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data ?? [];
  }

  async markAsRead(notificationId: string) {
    const { data, error } = await this.supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notificationId)
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  async markAllAsRead(userId: string) {
    const { data, error } = await this.supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", userId)
      .eq("is_read", false)
      .select();

    if (error) throw error;

    return data ?? [];
  }

  async deleteNotification(notificationId: string) {
    const { error } = await this.supabase
      .from("notifications")
      .delete()
      .eq("id", notificationId);

    if (error) throw error;

    return { success: true };
  }
}
