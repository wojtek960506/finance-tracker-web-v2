import clsx from 'clsx';
import { useTranslation } from 'react-i18next';

import { useLanguage } from '@shared/hooks';
import type { TransactionTotalsOverall } from '@transactions/api';
import { formatCurrencyAmount } from '@transactions/utils';

type NormalizedTotalsSummaryProps = {
  overall: TransactionTotalsOverall;
};

export const NormalizedTotalsSummary = ({ overall }: NormalizedTotalsSummaryProps) => {
  const { t } = useTranslation('transactions');
  const { language } = useLanguage();

  const baseCurrency = overall.normalizedBaseCurrency;
  const incomeAmount = overall.income.normalizedTotalAmount;
  const expenseAmount = overall.expense.normalizedTotalAmount;

  if (!baseCurrency || (incomeAmount === undefined && expenseAmount === undefined)) {
    return null;
  }

  const nettoAmount = (incomeAmount ?? 0) - (expenseAmount ?? 0);
  const sign = nettoAmount >= 0 ? '+' : '';
  const colorClass = nettoAmount < 0 ? 'text-destructive' : 'text-bt-primary';

  return (
    <div className="flex shrink-0 flex-col items-end gap-0.5 text-right">
      <span
        className={clsx(
          'whitespace-nowrap text-base font-semibold sm:text-lg',
          colorClass,
        )}
      >
        {sign}
        {formatCurrencyAmount(nettoAmount, baseCurrency, language)}
      </span>
      <p
        className="max-w-44 text-xs text-text-muted"
        title={t('normalizedTotalsEstimationTooltip')}
      >
        {t('normalizedTotalsEstimationNote')}
      </p>
    </div>
  );
};
