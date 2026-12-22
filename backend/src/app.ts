
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import healthRoutes from './routes/health.routes';
import authRoutes from './routes/auth.routes';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Bem-vindo ao NÔDJUNTA MOBILIDADE API',
    project: 'NÔDJUNTA MOBILIDADE',
    version: '1.0.0'
  });
});

// Verificação do servidor
app.use('/api/health', healthRoutes);

// Autenticação
app.use('/api/auth', authRoutes);

// Rota não encontrada
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Rota não encontrada.'
  });
});

export default app;
