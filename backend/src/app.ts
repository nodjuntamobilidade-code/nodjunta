import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import healthRoutes from './routes/health.routes';
import authRoutes from './routes/auth.routes';
import profileRoutes from './routes/profile.routes';
import driverRoutes from './routes/driver.routes';
import tripRoutes from './routes/trip.routes';
import vehicleRoutes from './routes/vehicle.routes';
import paymentRoutes from './routes/payment.routes';

import { errorHandler } from './middlewares/error.middleware';
import {
  generalLimiter,
  authLimiter
} from './middlewares/rate-limit.middleware';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Proteção geral: máximo de 100 pedidos em 15 minutos
app.use(generalLimiter);

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Bem-vindo ao NÔDJUNTA MOBILIDADE API',
    project: 'NÔDJUNTA MOBILIDADE',
    version: '1.0.0'
  });
});

app.use('/api/health', healthRoutes);

// Proteção adicional para registo e início de sessão
app.use('/api/auth', authLimiter, authRoutes);

app.use('/api/profile', profileRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/payments', paymentRoutes);

// Rota não encontrada
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Rota não encontrada.'
  });
});

// Tratamento centralizado de erros
app.use(errorHandler);

export default app;
