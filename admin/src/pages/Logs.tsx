import React, { useEffect, useState } from 'react';
import { api, formatDate } from '../api';

type LogRow = {
  id: string;
  action: string;
  description: string | null;
  created_at: string;
  admin: { full_name: string | null } | null;
  target_user: { full_name: string | null } | null;
};

export default function Logs() {
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .logs()
      .then(result => setLogs((result.logs ?? []) as LogRow[]))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <h1 className="page-title">Registo de atividades</h1>
      <p className="page-sub">
        Todas as decisões administrativas ficam registadas.
      </p>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="loading">A carregar…</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Administrador</th>
                <th>Ação</th>
                <th>Utilizador afetado</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 && (
                <tr>
                  <td colSpan={4} className="empty">
                    Ainda não existem atividades registadas.
                  </td>
                </tr>
              )}

              {logs.map(log => (
                <tr key={log.id}>
                  <td className="muted">{formatDate(log.created_at)}</td>
                  <td>{log.admin?.full_name ?? '—'}</td>
                  <td>{log.description ?? log.action}</td>
                  <td className="muted">
                    {log.target_user?.full_name ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
