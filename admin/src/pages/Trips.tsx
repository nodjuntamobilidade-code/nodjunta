import React, { useEffect, useState } from 'react';
import { api, formatCFA, formatDate, TripRow } from '../api';

const STATUS_TAG: Record<string, string> = {
  requested: 'tag--pending',
  accepted: 'tag--pending',
  in_progress: 'tag--pending',
  completed: 'tag--ok',
  cancelled: 'tag--bad',
};

const STATUS_LABEL: Record<string, string> = {
  requested: 'Solicitada',
  accepted: 'Aceite',
  in_progress: 'Em curso',
  completed: 'Concluída',
  cancelled: 'Cancelada',
};

export default function Trips() {
  const [trips, setTrips] = useState<TripRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .trips()
      .then(result => setTrips(result.trips))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <h1 className="page-title">Viagens</h1>
      <p className="page-sub">Últimas 200 viagens da plataforma.</p>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="loading">A carregar…</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Origem</th>
                <th>Destino</th>
                <th>Passageiro</th>
                <th>Motorista</th>
                <th>Estado</th>
                <th>Valor</th>
                <th>Data</th>
              </tr>
            </thead>
            <tbody>
              {trips.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty">
                    Ainda não existem viagens.
                  </td>
                </tr>
              )}

              {trips.map(trip => (
                <tr key={trip.id}>
                  <td>{trip.pickup_address}</td>
                  <td>{trip.destination_address}</td>
                  <td className="muted">
                    {trip.passenger?.full_name ?? '—'}
                  </td>
                  <td className="muted">
                    {trip.driver?.profiles?.full_name ?? '—'}
                  </td>
                  <td>
                    <span
                      className={`tag ${STATUS_TAG[trip.status] ?? 'tag--neutral'}`}
                    >
                      {STATUS_LABEL[trip.status] ?? trip.status}
                    </span>
                  </td>
                  <td>
                    {formatCFA(trip.final_price ?? trip.estimated_price)}
                  </td>
                  <td className="muted">{formatDate(trip.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
