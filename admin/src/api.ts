// Cliente da API do painel de administração.
// Todos os pedidos passam pelo proxy do servidor de desenvolvimento (/api),
// por isso a autenticação é feita por token no cabeçalho Authorization.

const TOKEN_KEY = 'nodjunta_admin_token';

export type Session = {
  token: string;
  userId: string;
  name: string;
};

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; token?: string | null } = {}
): Promise<T> {
  const token = options.token ?? getToken();

  const response = await fetch(path, {
    method: options.method ?? 'GET',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};

  if (!response.ok) {
    throw new ApiError(
      data.message ?? data.error ?? 'Não foi possível completar o pedido.',
      response.status
    );
  }

  return data as T;
}

export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: 'passenger' | 'driver' | 'admin';
  is_active?: boolean;
  created_at?: string;
};

export type DriverRow = {
  id: string;
  license_number: string;
  verification_status: 'pending' | 'approved' | 'rejected';
  is_online: boolean;
  created_at: string;
  profiles: { full_name: string | null; phone: string | null; is_active: boolean } | null;
};

export type TripRow = {
  id: string;
  pickup_address: string;
  destination_address: string;
  status: string;
  estimated_price: number | null;
  final_price: number | null;
  created_at: string;
  passenger: { full_name: string | null; phone: string | null } | null;
  driver: {
    profiles: { full_name: string | null; phone: string | null } | null;
  } | null;
};

export type PaymentRow = {
  id: string;
  trip_id: string;
  amount: number;
  currency: string;
  payment_method: string;
  status: string;
  created_at: string;
};

export type AdminLogRow = {
  id: string;
  action: string;
  description: string | null;
  created_at: string;
  admin_id: string;
  target_user_id: string | null;
};

export type Statistics = {
  passengers: number;
  drivers: number;
  trips: number;
  vehicles: number;
  payments: number;
};

export const api = {
  async login(email: string, password: string): Promise<Session> {
    const result = await request<{
      session?: { access_token: string; user: { id: string } };
      user?: { id: string };
      message?: string;
    }>('/api/auth/login', { method: 'POST', body: { email, password } });

    if (!result.session?.access_token) {
      throw new ApiError(result.message ?? 'Sessão não devolvida.', 401);
    }

    const profile = await request<{ profile: Profile }>('/api/profile/me', {
      token: result.session.access_token,
    });

    if (profile.profile.role !== 'admin') {
      throw new ApiError('Esta conta não tem acesso à administração.', 403);
    }

    setToken(result.session.access_token);

    return {
      token: result.session.access_token,
      userId: result.session.user.id,
      name: profile.profile.full_name ?? 'Administrador',
    };
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    return request<{ message: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: { email },
      token: null,
    });
  },

  async resetPassword(input: {
    accessToken: string;
    refreshToken: string;
    password: string;
  }): Promise<{ message: string }> {
    return request<{ message: string }>('/api/auth/reset-password', {
      method: 'POST',
      token: null,
      body: {
        access_token: input.accessToken,
        refresh_token: input.refreshToken,
        password: input.password,
      },
    });
  },

  async me(): Promise<Profile> {
    const result = await request<{ profile: Profile }>('/api/profile/me');

    if (result.profile.role !== 'admin') {
      throw new ApiError('Esta conta não tem acesso à administração.', 403);
    }

    return result.profile;
  },

  stats: () =>
    request<{ statistics: Statistics }>('/api/admin/stats'),

  users: () =>
    request<{ users: Profile[] }>('/api/admin/users'),

  setUserStatus: (id: string, isActive: boolean) =>
    request<{ message: string }>(`/api/admin/users/${id}/status`, {
      method: 'PATCH',
      body: { is_active: isActive },
    }),

  drivers: () =>
    request<{ drivers: DriverRow[] }>('/api/admin/drivers'),

  pendingDrivers: () =>
    request<{ drivers: DriverRow[] }>('/api/admin/drivers/pending'),

  verifyDriver: (id: string, status: 'approved' | 'rejected') =>
    request<{ message: string }>(`/api/admin/drivers/${id}/verification`, {
      method: 'PATCH',
      body: { status },
    }),

  trips: () =>
    request<{ trips: TripRow[] }>('/api/admin/trips'),

  payments: () =>
    request<{ payments: PaymentRow[] }>('/api/admin/payments'),

  logs: () =>
    request<{ logs: AdminLogRow[] }>('/api/admin/logs'),
};

export function logout() {
  setToken(null);
}

export function formatCFA(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';

  return `${Number(value).toLocaleString('pt-PT')} XOF`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';

  return new Date(value).toLocaleString('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
