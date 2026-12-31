import React, { useEffect, useState } from 'react';
import { api, getToken, logout, Session } from './api';
import Brand from './components/Brand';
import Dashboard from './pages/Dashboard';
import Drivers from './pages/Drivers';
import Login from './pages/Login';
import Logs from './pages/Logs';
import Payments from './pages/Payments';
import Trips from './pages/Trips';
import Users from './pages/Users';

type Page = 'dashboard' | 'users' | 'drivers' | 'trips' | 'payments' | 'logs';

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

  // Retoma a sessão guardada, mas só se a conta continuar a ser de
  // administração.
  useEffect(() => {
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

  if (checking) {
    return <div className="loading">A carregar…</div>;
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
