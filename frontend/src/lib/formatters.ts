import { format } from 'date-fns';

export function formatCurrency(
  amount: number,
  currency: 'LAK' | 'THB' | 'USD' = 'LAK'
): string {
  const localeMap = { LAK: 'lo-LA', THB: 'th-TH', USD: 'en-US' };
  return new Intl.NumberFormat(localeMap[currency], {
    style: 'currency',
    currency,
    minimumFractionDigits: currency === 'LAK' ? 0 : 2,
  }).format(amount);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('lo-LA').format(n);
}

export function formatDate(iso: string, fmt = 'dd/MM/yyyy'): string {
  return format(new Date(iso), fmt);
}

export function formatDateTime(iso: string): string {
  return format(new Date(iso), 'dd/MM/yyyy HH:mm');
}
