import { useDashboardSummary } from '@dashboard/api';
import clsx from 'clsx';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button, Card, LoadingCard } from '@ui';

import { RecentTransactionsSection } from './recent-transactions';
import { DashboardSummaryCards } from './summary-cards';

export const DashboardPage = () => {
  const { t } = useTranslation('dashboard');
  const { data: summary, isLoading, error, refetch } = useDashboardSummary();

  if (isLoading) {
    return (
      <div
        className="flex flex-1 flex-col items-center justify-center p-4"
        data-testid="dashboard-loading-state"
      >
        <LoadingCard
          title={t('loadingTitle')}
          description={t('loadingDescription')}
          widthClassName="max-w-[35rem]"
        />
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div
        className="flex flex-1 flex-col items-center justify-center p-4"
        data-testid="dashboard-error-state"
      >
        <Card className="max-w-[35rem] items-center gap-3 p-6 text-center sm:p-8">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertCircle className="size-6" />
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-bold text-fg sm:text-xl">{t('errorTitle')}</h2>
            <p className="max-w-md text-xs text-text-muted sm:text-sm">
              {error?.message || t('errorDescription')}
            </p>
          </div>

          <Button
            variant="primary"
            onClick={() => void refetch()}
            className="mt-2 flex items-center gap-2"
          >
            <RefreshCw className="size-4" />
            <span>{t('retry')}</span>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div
      className={clsx(
        'mx-auto flex h-full min-h-0 w-full max-w-[120rem] flex-col gap-5 sm:gap-6',
        'overflow-y-auto p-1 sm:p-2',
      )}
      data-testid="dashboard-page"
    >
      <header className="flex flex-col gap-0.5">
        <h1 className="text-xl font-bold tracking-tight text-fg sm:text-2xl">
          {t('title')}
        </h1>
        <p className="text-xs text-text-muted sm:text-sm">{t('subtitle')}</p>
      </header>

      <DashboardSummaryCards summary={summary} />

      <RecentTransactionsSection transactions={summary.recentTransactions ?? []} />
    </div>
  );
};
