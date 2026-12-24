export function formatCFA(
  amount: number | string | null | undefined
): string {
  if (amount === null || amount === undefined || amount === '') {
    return '— FCFA';
  }

  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return '— FCFA';
  }

  const formatted = Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  return `${formatted} FCFA`;
}
