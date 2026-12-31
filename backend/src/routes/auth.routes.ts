
import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { getSupabaseClient } from '../config/supabase';
import { validateRegisterInput } from '../validators/auth.validator';

const router = Router();

const MIN_PASSWORD_LENGTH = 8;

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

// PEDIDO DE RECUPERAÇÃO DE PALAVRA-PASSE
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body ?? {};

    if (
      typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Endereço de email inválido.'
      });
    }

    const supabase = getSupabaseClient();

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase()
    );

    if (error) {
      console.error(
        'Erro ao enviar recuperação de palavra-passe:',
        error.message
      );
    }

    // Resposta igual com ou sem conta, para não revelar emails registados.
    return res.status(200).json({
      success: true,
      message:
        'Se existir uma conta com este email, enviámos as instruções para definires uma nova palavra-passe.'
    });

  } catch (error) {
    console.error('Erro na recuperação de palavra-passe:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível enviar as instruções.'
    });
  }
});

// DEFINIR NOVA PALAVRA-PASSE (a partir da ligação enviada por email)
router.post('/reset-password', async (req, res) => {
  try {
    const { access_token, refresh_token, password } = req.body ?? {};

    if (
      typeof access_token !== 'string' ||
      !access_token ||
      typeof refresh_token !== 'string' ||
      !refresh_token
    ) {
      return res.status(400).json({
        success: false,
        message: 'Ligação de recuperação inválida.'
      });
    }

    if (
      typeof password !== 'string' ||
      password.length < MIN_PASSWORD_LENGTH
    ) {
      return res.status(400).json({
        success: false,
        message:
          `A palavra-passe deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`
      });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error(
        'Configuração do Supabase não encontrada. Verifica o ficheiro .env.'
      );
    }

    // Cliente próprio: a sessão de recuperação não deve alterar o cliente
    // partilhado usado pelo resto da API.
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const { error: sessionError } = await supabase.auth.setSession({
      access_token,
      refresh_token
    });

    if (sessionError) {
      return res.status(400).json({
        success: false,
        message:
          'A ligação de recuperação expirou. Pede um novo email.'
      });
    }

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Palavra-passe atualizada. Já podes iniciar sessão.'
    });

  } catch (error) {
    console.error('Erro ao definir nova palavra-passe:', error);

    return res.status(500).json({
      success: false,
      message: 'Não foi possível atualizar a palavra-passe.'
    });
  }
});

export default router;
