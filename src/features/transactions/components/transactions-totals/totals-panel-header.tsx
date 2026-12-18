import { useTranslation } from 'react-i18next';

import type { TransactionTotalsOverall } from '@transactions/api';

import { NormalizedTotalsSummary } from './normalized-totals-summary';

type TotalsPanelHeaderProps = {
  overall?: TransactionTotalsOverall;
};

export const TotalsPanelHeader = ({ overall }: TotalsPanelHeaderProps) => {
  const { t } = useTranslation('transactions');

  return (
    <>
      <div className="flex flex-col gap-1 sm:hidden">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{t('totals')}</h2>
          {overall && <NormalizedTotalsSummary overall={overall} compact />}
        </div>
        <p className="text-sm text-text-muted">{t('totalsDescription')}</p>
      </div>

      <div className="hidden sm:flex sm:items-start sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="text-lg font-semibold sm:text-xl">{t('totals')}</h2>
          <p className="text-sm text-text-muted">{t('totalsDescription')}</p>
        </div>
        {overall && <NormalizedTotalsSummary overall={overall} />}
      </div>
    </>
  );
};
