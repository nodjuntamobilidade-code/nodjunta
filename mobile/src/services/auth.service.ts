import { apiRequest } from '../config/api';
import type {
  AuthResponse,
} from '../types/user';

export const authService = {
  async login(
    email: string,
    password: string
  ): Promise<AuthResponse> {
    return apiRequest<AuthResponse>(
      '/api/auth/login',
      {
        method: 'POST',
        body: {
          email,
          password,
        },
      }
    );
  },

  async forgotPassword(
    email: string
  ): Promise<{ success: boolean; message?: string }> {
    return apiRequest<{ success: boolean; message?: string }>(
      '/api/auth/forgot-password',
      {
        method: 'POST',
        body: {
          email,
        },
      }
    );
  },

  async register(data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: 'passenger' | 'driver';
    license_number?: string;
  }): Promise<AuthResponse> {
    return apiRequest<AuthResponse>(
      '/api/auth/register',
      {
        method: 'POST',
        body: data,
      }
    );
  },
};
