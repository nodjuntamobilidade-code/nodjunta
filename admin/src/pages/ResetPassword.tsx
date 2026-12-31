import React, { useState } from 'react';
import { api, ApiError } from '../api';
import Brand from '../components/Brand';

type Props = {
  accessToken: string;
  refreshToken: string;
  onDone: () => void;
};

// Chegada pela ligação de recuperação enviada por email:
// /#access_token=…&refresh_token=…&type=recovery
export default function ResetPassword({
  accessToken,
  refreshToken,
  onDone,
}: Props) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (password.length < 8) {
      setError('A palavra-passe deve ter pelo menos 8 caracteres.');
      return;
    }

    if (password !== confirm) {
      setError('As palavras-passe não coincidem.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const result = await api.resetPassword({
        accessToken,
        refreshToken,
        password,
      });

      setDone(result.message);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível atualizar a palavra-passe.'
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
          Nova palavra-passe
        </div>

        {done ? (
          <>
            <div className="notice">{done}</div>
            <button className="btn" type="button" onClick={onDone}>
              Ir para o início de sessão
            </button>
          </>
        ) : (
          <>
            <div className="field">
              <label htmlFor="new-password">Nova palavra-passe</label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder="Mínimo 8 caracteres"
              />
            </div>

            <div className="field">
              <label htmlFor="confirm-password">Repetir palavra-passe</label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={event => setConfirm(event.target.value)}
                placeholder="••••••••"
              />
            </div>

            <button className="btn" type="submit" disabled={loading}>
              {loading ? 'A guardar…' : 'Guardar palavra-passe'}
            </button>

            {error && <div className="error">{error}</div>}
          </>
        )}
      </form>
    </div>
  );
}
