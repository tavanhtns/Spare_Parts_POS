import { format } from 'date-fns';

export function formatCurrency(
  amount: number,
  currency: 'LAK' | 'THB' | 'USD' = 'LAK'
): string {
  if (currency === 'LAK') {
    return '₭' + new Intl.NumberFormat('lo-LA', { minimumFractionDigits: 0 }).format(amount);
  }
  const localeMap = { THB: 'th-TH', USD: 'en-US' } as const;
  return new Intl.NumberFormat(localeMap[currency as 'THB' | 'USD'], {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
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
