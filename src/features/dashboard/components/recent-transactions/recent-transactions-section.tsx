import type { DashboardTransactionResponse } from '@dashboard/api';
import { DASHBOARD_ROUTES } from '@dashboard/consts';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { ButtonLink } from '@ui';

import { RecentTransactionRow } from './recent-transaction-row';
import { RecentTransactionsEmptyState } from './recent-transactions-empty-state';

export type RecentTransactionsSectionProps = {
  transactions: DashboardTransactionResponse[];
};

export const RecentTransactionsSection = ({
  transactions,
}: RecentTransactionsSectionProps) => {
  const { t } = useTranslation('dashboard');
  const hasTransactions = transactions.length > 0;

  return (
    <section
      className="flex flex-col gap-3 sm:gap-4"
      aria-labelledby="recent-transactions-heading"
      data-testid="recent-transactions-section"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2
            id="recent-transactions-heading"
            className="text-lg font-bold text-fg sm:text-xl"
          >
            {t('recentTransactions.title')}
          </h2>
          <p className="text-xs text-text-muted sm:text-sm">
            {t('recentTransactions.subtitle', { count: transactions.length })}
          </p>
        </div>

        {hasTransactions && (
          <ButtonLink
            to={DASHBOARD_ROUTES.transactions}
            variant="outline"
            className="flex items-center gap-1.5"
          >
            <span data-testid="show-more-transactions-link">
              {t('recentTransactions.showMore')}
            </span>
            <ArrowRight className="size-3.5 sm:size-4" />
          </ButtonLink>
        )}
      </div>

      {!hasTransactions && <RecentTransactionsEmptyState />}

      {hasTransactions && (
        <ul
          className="flex flex-col gap-2 sm:gap-2.5"
          data-testid="recent-transactions-list"
        >
          {transactions.map((transaction) => (
            <RecentTransactionRow key={transaction.id} transaction={transaction} />
          ))}
        </ul>
      )}
    </section>
  );
};
