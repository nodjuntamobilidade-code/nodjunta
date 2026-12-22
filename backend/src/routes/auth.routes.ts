
import { Router } from 'express';
import { validateRegisterInput } from '../validators/auth.validator';

const router = Router();

// Registo de passageiros e motoristas
router.post('/register', (req, res) => {
  const validation = validateRegisterInput(req.body);

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: validation.message
    });
  }

  return res.status(501).json({
    success: false,
    message: 'Dados validados. A gravação na base de dados será implementada na próxima etapa.'
  });
});

// Início de sessão
router.post('/login', (_req, res) => {
  return res.status(501).json({
    success: false,
    message: 'Autenticação será implementada na próxima etapa.'
  });
});

export default router;
