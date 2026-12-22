
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Bem-vindo ao NÔDJUNTA MOBILIDADE API'
  });
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'online',
    project: 'NÔDJUNTA MOBILIDADE',
    version: '1.0.0'
  });
});

export default app;
