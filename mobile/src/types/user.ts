export type UserRole =
  | 'passenger'
  | 'driver'
  | 'admin';

export interface AppUser {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  created_at?: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: AppUser;
  token?: string;
}
