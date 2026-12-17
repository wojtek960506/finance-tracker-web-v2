export const formatCurrency = (
  amount: number,
  currency: string | undefined,
  language: string,
): string => {
  const formatted = new Intl.NumberFormat(language, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  return currency ? `${formatted} ${currency}` : formatted;
};

export const formatSignedCurrency = (
  amount: number,
  currency: string | undefined,
  language: string,
): string => {
  const formatted = new Intl.NumberFormat(language, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  }).format(amount);

  return currency ? `${formatted} ${currency}` : formatted;
};

export const getNetVariant = (amount: number): 'positive' | 'negative' | 'neutral' => {
  if (amount > 0) return 'positive';
  if (amount < 0) return 'negative';
  return 'neutral';
};

export const formatPercentage = (percentage: number, language: string): string => {
  const formatted = new Intl.NumberFormat(language, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  }).format(percentage);

  return `${formatted}%`;
};

export const formatCount = (count: number, language: string): string =>
  new Intl.NumberFormat(language).format(count);
