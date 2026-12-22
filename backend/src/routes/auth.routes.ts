
import { Router } from 'express';
import { getSupabaseClient } from '../config/supabase';
import { validateRegisterInput } from '../validators/auth.validator';

const router = Router();

// REGISTO DE PASSAGEIROS E MOTORISTAS
router.post('/register', async (req, res) => {
  try {
    const validation = validateRegisterInput(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message
      });
    }

    const { name, email, phone, password, role, license_number } = req.body;

    if (role === 'driver' &&
        (typeof license_number !== 'string' || !license_number.trim())) {
      return res.status(400).json({
        success: false,
        message: 'O número da carta de condução é obrigatório para motoristas.'
      });
    }

    const supabase = getSupabaseClient();

    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: name.trim(),
          phone: phone.trim(),
          role,
          license_number: role === 'driver'
            ? license_number.trim()
            : null
        }
      }
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(201).json({
      success: true,
      message: data.session
        ? 'Conta criada com sucesso.'
        : 'Conta criada. Verifica o teu email para confirmar o registo.',
      user: data.user,
      session: data.session
    });

  } catch (error) {
    console.error('Erro no registo:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível criar a conta.'
    });
  }
});

// INÍCIO DE SESSÃO
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Email e palavra-passe são obrigatórios.'
      });
    }

    const supabase = getSupabaseClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password
    });

    if (error) {
      return res.status(401).json({
        success: false,
        message: 'Email ou palavra-passe incorretos.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Sessão iniciada com sucesso.',
      user: data.user,
      session: data.session
    });

  } catch (error) {
    console.error('Erro no login:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível iniciar sessão.'
    });
  }
});

export default router;
