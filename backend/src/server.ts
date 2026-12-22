
import dotenv from 'dotenv';
import app from './app';

dotenv.config();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('================================');
  console.log('NÔDJUNTA MOBILIDADE');
  console.log(`Servidor iniciado na porta ${PORT}`);
  console.log('================================');
});
