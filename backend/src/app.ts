import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import healthRoutes from './routes/health.routes';
import authRoutes from './routes/auth.routes';
import profileRoutes from './routes/profile.routes';
import driverRoutes from './routes/driver.routes';
import tripRoutes from './routes/trips.routes';
import vehicleRoutes from './routes/vehicle.routes';
import paymentRoutes from './routes/payment.routes';
import notificationRoutes from './routes/notification';
import locationRoutes from './routes/locations';
import pushRoutes from './routes/push';

import adminRoutes from './routes/admin.routes';
import adminStatsRoutes from './routes/admin-stats.routes';
import adminUsersRoutes from './routes/admin-users.routes';
import adminUserDetailsRoutes from './routes/admin-user-details.routes';
import adminUserStatusRoutes from './routes/admin-user-status.routes';
import adminLogsRoutes from './routes/admin-logs.routes';

import { errorHandler } from './middlewares/error.middleware';
import {
  generalLimiter,
  authLimiter,
} from './middlewares/rate-limit.middleware';

const app = express();

// O serviço corre atrás de um proxy (nginx/Render). Sem isto, a limitação de
// pedidos e os registos vêem o IP do proxy em vez do do cliente.
app.set('trust proxy', 1);

// Segurança
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Limitação de pedidos
app.use(generalLimiter);

// Rota principal
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Bem-vindo ao NÔDJUNTA MOBILIDADE API',
    project: 'NÔDJUNTA MOBILIDADE',
    version: '1.0.0',
  });
});

// Rotas principais
app.use('/api/health', healthRoutes);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/profile', profileRoutes);

// Motoristas e veículos
app.use('/api/driver', driverRoutes);
app.use('/api/vehicles', vehicleRoutes);

// Viagens e localização
app.use('/api/trips', tripRoutes);
app.use('/api/locations', locationRoutes);

// Pagamentos e notificações
app.use('/api/payments', paymentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/push', pushRoutes);

// Administração
app.use('/api/admin', adminRoutes);
app.use('/api/admin/stats', adminStatsRoutes);
app.use('/api/admin/users', adminUsersRoutes);
app.use('/api/admin/users', adminUserDetailsRoutes);
app.use('/api/admin/users', adminUserStatusRoutes);
app.use('/api/admin/logs', adminLogsRoutes);

// Rota não encontrada
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Rota não encontrada.',
  });
});

// Tratamento de erros
app.use(errorHandler);

export default app;
