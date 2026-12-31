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
  const [notice, setNotice] = useState('');
  const [recovering, setRecovering] = useState(false);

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

  async function handleRecover(event: React.FormEvent) {
    event.preventDefault();

    if (!email.trim()) {
      setError('Indica o email da tua conta.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setNotice('');

      const result = await api.forgotPassword(email.trim());

      setNotice(result.message);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível enviar as instruções.'
      );
    } finally {
      setLoading(false);
    }
  }

  function switchMode(next: boolean) {
    setRecovering(next);
    setError('');
    setNotice('');
    setPassword('');
  }

  return (
    <div className="login">
      <form
        className="login__card"
        onSubmit={recovering ? handleRecover : handleSubmit}
      >
        <div className="login__logo">NJ</div>

        <Brand slogan />

        <div className="login__title" style={{ marginTop: 26 }}>
          {recovering
            ? 'Recuperar palavra-passe'
            : 'Painel de administração'}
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

        {!recovering && (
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
        )}

        <button className="btn" type="submit" disabled={loading}>
          {recovering
            ? loading
              ? 'A enviar…'
              : 'Enviar instruções'
            : loading
              ? 'A entrar…'
              : 'Entrar'}
        </button>

        {!recovering && (
          <button
            className="linkbtn"
            type="button"
            onClick={() => switchMode(true)}
          >
            Esqueci-me da palavra-passe
          </button>
        )}

        {recovering && (
          <button
            className="linkbtn"
            type="button"
            onClick={() => switchMode(false)}
          >
            Voltar ao início de sessão
          </button>
        )}

        {notice && <div className="notice">{notice}</div>}
        {error && <div className="error">{error}</div>}
      </form>
    </div>
  );
}
