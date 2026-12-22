
export type UserRole = 'passenger' | 'driver';

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
}

export function validateRegisterInput(
  data: any
): { valid: boolean; message?: string } {
  if (!data || typeof data !== 'object') {
    return {
      valid: false,
      message: 'Dados inválidos.'
    };
  }

  const { name, email, phone, password, role } = data;

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof phone !== 'string' ||
    typeof password !== 'string' ||
    !name.trim() ||
    !email.trim() ||
    !phone.trim() ||
    !password
  ) {
    return {
      valid: false,
      message: 'Todos os campos são obrigatórios.'
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      valid: false,
      message: 'Endereço de email inválido.'
    };
  }

  if (password.length < 8) {
    return {
      valid: false,
      message: 'A palavra-passe deve ter pelo menos 8 caracteres.'
    };
  }

  if (!['passenger', 'driver'].includes(role)) {
    return {
      valid: false,
      message: 'Tipo de utilizador inválido.'
    };
  }

  return { valid: true };
}
