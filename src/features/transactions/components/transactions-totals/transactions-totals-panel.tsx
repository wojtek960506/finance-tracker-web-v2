import { useQuery } from '@tanstack/react-query';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';

import { useSettingsStore } from '@store/settings-store';
import type { TransactionFilters } from '@transactions/api';
import { getTransactionTotals } from '@transactions/api';
import { Card, LoadingState } from '@ui';

import { CurrenciesTotals } from './currencies-totals';
import { NormalizedTotalsSummary } from './normalized-totals-summary';
import { OverallTotals } from './overall-totals';

type TransactionsTotalsPanelProps = {
  filters: TransactionFilters;
};

export const TransactionsTotalsPanel = ({ filters }: TransactionsTotalsPanelProps) => {
  const { t } = useTranslation('transactions');
  const baseCurrency = useSettingsStore((state) => state.baseCurrency);

  const { data, isLoading, error } = useQuery({
    queryKey: ['transaction-totals', filters, baseCurrency],
    queryFn: async () => await getTransactionTotals(filters, baseCurrency),
  });

  return (
    <Card
      className={clsx(
        'h-full w-full min-w-0 max-w-full gap-4 overflow-hidden',
        'rounded-3xl border-fg/20 bg-modal-bg/95',
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="text-lg font-semibold sm:text-xl">{t('totals')}</h2>
          <p className="text-sm text-text-muted">{t('totalsDescription')}</p>
        </div>
        {data?.overall && <NormalizedTotalsSummary overall={data.overall} />}
      </div>

      {isLoading && (
        <LoadingState
          title={t('loadingTotals')}
          description={t('loadingTotalsDescription')}
          className="flex-1 py-6"
        />
      )}
      {error && <p className="text-destructive">{error.message}</p>}

      {data && (
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-hidden">
          <OverallTotals overall={data.overall} />
          <div className="scrollbar-track-modal min-h-0 overflow-y-auto">
            <CurrenciesTotals byCurrency={data.byCurrency} />
          </div>
        </div>
      )}
    </Card>
  );
};
