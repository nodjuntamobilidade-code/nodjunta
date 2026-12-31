import rateLimit from 'express-rate-limit';

// Os limites podem ser ajustados por ambiente sem alterar o código.
// Os valores por omissão são os de produção.
function envLimit(name: string, fallback: number): number {
  const value = Number(process.env[name]);

  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: envLimit('RATE_LIMIT_GENERAL', 100),
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiados pedidos. Aguarda 15 minutos e tenta novamente.'
  }
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: envLimit('RATE_LIMIT_AUTH', 10),
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiadas tentativas de autenticação. Aguarda 15 minutos.'
  }
});
