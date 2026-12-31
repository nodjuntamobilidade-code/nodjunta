import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// O painel fala com a API através do próprio servidor de desenvolvimento
// (mesma origem), por isso não há CORS nem URL absoluta no código do cliente.
const apiTarget = process.env.VITE_API_TARGET ?? 'http://localhost:8000';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
});
