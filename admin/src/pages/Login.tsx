import React, { useState } from 'react';
import { api, ApiError, Session } from '../api';
import Brand from '../components/Brand';

type Props = {
  onLogin: (session: Session) => void;
};

export default function Login({ onLogin }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!email.trim() || !password) {
      setError('Preenche o email e a palavra-passe.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const session = await api.login(email.trim(), password);

      onLogin(session);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Não foi possível iniciar sessão.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login">
      <form className="login__card" onSubmit={handleSubmit}>
        <div className="login__logo">NJ</div>

        <Brand slogan />

        <div className="login__title" style={{ marginTop: 26 }}>
          Painel de administração
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={event => setEmail(event.target.value)}
            placeholder="admin@nodjunta.gw"
          />
        </div>

        <div className="field">
          <label htmlFor="password">Palavra-passe</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            placeholder="••••••••"
          />
        </div>

        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'A entrar…' : 'Entrar'}
        </button>

        {error && <div className="error">{error}</div>}
      </form>
    </div>
  );
}
