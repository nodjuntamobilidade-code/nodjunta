export type UserRole =
  | 'passenger'
  | 'driver'
  | 'admin';

export interface AppUser {
  id: string;
  email: string;
  user_metadata: {
    full_name?: string;
    phone?: string;
    role?: UserRole;
    license_number?: string | null;
  };
}

export interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  token_type: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: AppUser;
  session?: AuthSession | null;
}
