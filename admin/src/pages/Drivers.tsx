import React, { useEffect, useState } from 'react';
import { api, DriverRow, formatDate } from '../api';

const STATUS_TAG: Record<string, string> = {
  approved: 'tag--ok',
  pending: 'tag--pending',
  rejected: 'tag--bad',
};

const STATUS_LABEL: Record<string, string> = {
  approved: 'Aprovado',
  pending: 'Pendente',
  rejected: 'Rejeitado',
};

export default function Drivers() {
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  async function load() {
    try {
      setLoading(true);
      const result = await api.drivers();
      setDrivers(result.drivers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function verify(id: string, status: 'approved' | 'rejected') {
    try {
      setBusyId(id);
      setError('');
      await api.verifyDriver(id, status);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <>
      <h1 className="page-title">Motoristas</h1>
      <p className="page-sub">
        Aprovação de documentos e estado de verificação.
      </p>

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
                <th>Carta</th>
                <th>Estado</th>
                <th>Online</th>
                <th>Registo</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {drivers.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty">
                    Ainda não existem motoristas registados.
                  </td>
                </tr>
              )}

              {drivers.map(driver => (
                <tr key={driver.id}>
                  <td>{driver.profiles?.full_name ?? 'Sem nome'}</td>
                  <td className="muted">{driver.profiles?.phone ?? '—'}</td>
                  <td className="muted">{driver.license_number}</td>
                  <td>
                    <span
                      className={`tag ${STATUS_TAG[driver.verification_status] ?? 'tag--neutral'}`}
                    >
                      {STATUS_LABEL[driver.verification_status] ??
                        driver.verification_status}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`tag ${driver.is_online ? 'tag--ok' : 'tag--neutral'}`}
                    >
                      {driver.is_online ? 'Sim' : 'Não'}
                    </span>
                  </td>
                  <td className="muted">{formatDate(driver.created_at)}</td>
                  <td>
                    {driver.verification_status === 'pending' && (
                      <div className="row-actions">
                        <button
                          className="mini"
                          disabled={busyId === driver.id}
                          onClick={() => verify(driver.id, 'approved')}
                        >
                          Aprovar
                        </button>
                        <button
                          className="mini mini--danger"
                          disabled={busyId === driver.id}
                          onClick={() => verify(driver.id, 'rejected')}
                        >
                          Rejeitar
                        </button>
                      </div>
                    )}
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
