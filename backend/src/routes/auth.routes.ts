
import { Router } from 'express';

const router = Router();

// Registo de utilizador
router.post('/register', (req, res) => {
  const { name, email, phone, password, role } = req.body;

  if (!name || !email || !phone || !password || !role) {
    return res.status(400).json({
      success: false,
      message: 'Todos os campos são obrigatórios.'
    });
  }

  if (!['passenger', 'driver'].includes(role)) {
    return res.status(400).json({
      success: false,
      message: 'Tipo de utilizador inválido.'
    });
  }

  return res.status(501).json({
    success: false,
    message: 'Registo preparado. A ligação à base de dados será implementada na próxima etapa.'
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
