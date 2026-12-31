import React, { useEffect, useState } from 'react';
import { api, formatCFA, formatDate, PaymentRow } from '../api';

const METHOD_LABEL: Record<string, string> = {
  cash: 'Dinheiro',
  mobile_money: 'Carteira móvel',
  card: 'Cartão',
};

const STATUS_TAG: Record<string, string> = {
  paid: 'tag--ok',
  pending: 'tag--pending',
  failed: 'tag--bad',
  refunded: 'tag--neutral',
};

const STATUS_LABEL: Record<string, string> = {
  paid: 'Pago',
  pending: 'Pendente',
  failed: 'Falhado',
  refunded: 'Reembolsado',
};

export default function Payments() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .payments()
      .then(result => setPayments(result.payments))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <h1 className="page-title">Pagamentos</h1>
      <p className="page-sub">
        Registos de valores das viagens. Os pagamentos em dinheiro são
        confirmados manualmente.
      </p>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="loading">A carregar…</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Valor</th>
                <th>Método</th>
                <th>Estado</th>
                <th>Viagem</th>
                <th>Data</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty">
                    Ainda não existem pagamentos registados.
                  </td>
                </tr>
              )}

              {payments.map(payment => (
                <tr key={payment.id}>
                  <td>{formatCFA(payment.amount)}</td>
                  <td>{METHOD_LABEL[payment.payment_method] ?? payment.payment_method}</td>
                  <td>
                    <span
                      className={`tag ${STATUS_TAG[payment.status] ?? 'tag--neutral'}`}
                    >
                      {STATUS_LABEL[payment.status] ?? payment.status}
                    </span>
                  </td>
                  <td className="muted">{payment.trip_id.slice(0, 8)}…</td>
                  <td className="muted">{formatDate(payment.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
