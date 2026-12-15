export function formatCurrency(amount: number, showSign = false): string {
  const absFormatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  if (showSign) {
    if (amount > 0) return `+${absFormatted}`;
    if (amount < 0) return `-${absFormatted}`;
  }
  return amount < 0 ? `-${absFormatted}` : absFormatted;
}

export function formatShortDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatCompactCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateReferenceCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `MRD-2026-${suffix}`;
}

export function maskCardNumber(fullNumber: string, reveal: boolean): string {
  const digits = fullNumber.replace(/\s+/g, '');
  if (reveal) {
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  }
  const last4 = digits.slice(-4);
  return `••••  ••••  ••••  ${last4}`;
}
