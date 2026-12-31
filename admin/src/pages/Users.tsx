import React, { useEffect, useState } from 'react';
import { api, formatDate, Profile } from '../api';

const ROLE_LABEL: Record<string, string> = {
  passenger: 'Passageiro',
  driver: 'Motorista',
  admin: 'Administrador',
};

export default function Users() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  async function load() {
    try {
      setLoading(true);
      const result = await api.users();
      setUsers(result.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggle(user: Profile) {
    try {
      setBusyId(user.id);
      await api.setUserStatus(user.id, !(user.is_active ?? true));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <>
      <h1 className="page-title">Utilizadores</h1>
      <p className="page-sub">Passageiros, motoristas e administradores.</p>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="loading">A carregar…</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Telefone</th>
                <th>Função</th>
                <th>Estado</th>
                <th>Registo</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty">
                    Ainda não existem utilizadores.
                  </td>
                </tr>
              )}

              {users.map(user => {
                const active = user.is_active ?? true;

                return (
                  <tr key={user.id}>
                    <td>{user.full_name ?? 'Sem nome'}</td>
                    <td className="muted">{user.phone ?? '—'}</td>
                    <td>{ROLE_LABEL[user.role] ?? user.role}</td>
                    <td>
                      <span className={`tag ${active ? 'tag--ok' : 'tag--bad'}`}>
                        {active ? 'Ativa' : 'Suspensa'}
                      </span>
                    </td>
                    <td className="muted">{formatDate(user.created_at)}</td>
                    <td>
                      {user.role !== 'admin' && (
                        <div className="row-actions">
                          <button
                            className="mini mini--danger"
                            disabled={busyId === user.id}
                            onClick={() => toggle(user)}
                          >
                            {active ? 'Suspender' : 'Ativar'}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
