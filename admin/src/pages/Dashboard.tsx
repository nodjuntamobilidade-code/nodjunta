import React, { useEffect, useState } from 'react';
import { api, Statistics } from '../api';

export default function Dashboard() {
  const [stats, setStats] = useState<Statistics | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .stats()
      .then(result => setStats(result.statistics))
      .catch(err => setError(err.message));
  }, []);

  return (
    <>
      <h1 className="page-title">Visão geral</h1>
      <p className="page-sub">
        Estado atual da plataforma em Bissau, Guiné-Bissau.
      </p>

      {error && <div className="error">{error}</div>}

      {!stats && !error && <div className="loading">A carregar…</div>}

      {stats && (
        <div className="cards">
          <div className="card">
            <div className="card__label">Passageiros</div>
            <div className="card__value">{stats.passengers}</div>
          </div>
          <div className="card">
            <div className="card__label">Motoristas</div>
            <div className="card__value">{stats.drivers}</div>
          </div>
          <div className="card">
            <div className="card__label">Viagens</div>
            <div className="card__value">{stats.trips}</div>
          </div>
          <div className="card">
            <div className="card__label">Veículos</div>
            <div className="card__value">{stats.vehicles}</div>
          </div>
          <div className="card">
            <div className="card__label">Pagamentos</div>
            <div className="card__value">{stats.payments}</div>
          </div>
        </div>
      )}
    </>
  );
}
