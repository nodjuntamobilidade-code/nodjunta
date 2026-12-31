import React, { useEffect, useState } from 'react';
import { api, getToken, logout, Session } from './api';
import Brand from './components/Brand';
import Dashboard from './pages/Dashboard';
import Drivers from './pages/Drivers';
import Login from './pages/Login';
import Logs from './pages/Logs';
import Payments from './pages/Payments';
import ResetPassword from './pages/ResetPassword';
import Trips from './pages/Trips';
import Users from './pages/Users';

type Page = 'dashboard' | 'users' | 'drivers' | 'trips' | 'payments' | 'logs';

type Recovery = { accessToken: string; refreshToken: string };

// A ligação de recuperação enviada por email devolve os tokens no fragmento
// do endereço: /#access_token=…&refresh_token=…&type=recovery
function readRecovery(): Recovery | null {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));

  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');

  if (!accessToken || !refreshToken) return null;

  return { accessToken, refreshToken };
}

const NAV: { id: Page; label: string }[] = [
  { id: 'dashboard', label: 'Visão geral' },
  { id: 'users', label: 'Utilizadores' },
  { id: 'drivers', label: 'Motoristas' },
  { id: 'trips', label: 'Viagens' },
  { id: 'payments', label: 'Pagamentos' },
  { id: 'logs', label: 'Atividades' },
];

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [page, setPage] = useState<Page>('dashboard');
  const [recovery, setRecovery] = useState<Recovery | null>(readRecovery);

  // Retoma a sessão guardada, mas só se a conta continuar a ser de
  // administração.
  useEffect(() => {
    if (recovery) {
      setChecking(false);
      return;
    }

    if (!getToken()) {
      setChecking(false);
      return;
    }

    api
      .me()
      .then(profile => {
        setSession({
          token: getToken() as string,
          userId: profile.id,
          name: profile.full_name ?? 'Administrador',
        });
      })
      .catch(() => {
        logout();
      })
      .finally(() => setChecking(false));
  }, []);

  // A ligação do email pode chegar com o painel já aberto no mesmo separador:
  // nesse caso o fragmento muda sem recarregar a página.
  useEffect(() => {
    function handleHashChange() {
      const next = readRecovery();

      if (next) setRecovery(next);
    }

    window.addEventListener('hashchange', handleHashChange);

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (checking) {
    return <div className="loading">A carregar…</div>;
  }

  if (recovery) {
    return (
      <ResetPassword
        accessToken={recovery.accessToken}
        refreshToken={recovery.refreshToken}
        onDone={() => {
          window.history.replaceState(null, '', window.location.pathname);
          setRecovery(null);
        }}
      />
    );
  }

  if (!session) {
    return <Login onLogin={setSession} />;
  }

  function handleLogout() {
    logout();
    setSession(null);
    setPage('dashboard');
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <Brand />

        <nav className="nav">
          {NAV.map(item => (
            <button
              key={item.id}
              className={page === item.id ? 'active' : ''}
              onClick={() => setPage(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar__footer">
          <strong>{session.name}</strong>
          Administração
          <div>
            <button className="linkbtn" onClick={handleLogout}>
              Terminar sessão
            </button>
          </div>
        </div>
      </aside>

      <main className="main">
        {page === 'dashboard' && <Dashboard />}
        {page === 'users' && <Users />}
        {page === 'drivers' && <Drivers />}
        {page === 'trips' && <Trips />}
        {page === 'payments' && <Payments />}
        {page === 'logs' && <Logs />}
      </main>
    </div>
  );
}
