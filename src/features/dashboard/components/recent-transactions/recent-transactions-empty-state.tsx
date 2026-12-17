import { Plus, ReceiptText } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { ButtonLink, Card } from '@ui';

export const RecentTransactionsEmptyState = () => {
  const { t } = useTranslation('dashboard');

  return (
    <Card
      className="items-center gap-3 p-6 text-center sm:p-8"
      data-testid="recent-transactions-empty-state"
    >
      <div className="flex size-12 items-center justify-center rounded-2xl bg-card-border/40 text-text-muted">
        <ReceiptText className="size-6" />
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="text-base font-semibold text-fg sm:text-lg">
          {t('recentTransactions.emptyTitle')}
        </h3>
        <p className="max-w-md text-xs text-text-muted sm:text-sm">
          {t('recentTransactions.emptyDescription')}
        </p>
      </div>

      <ButtonLink to="/transactions/new" variant="primary" className="mt-2">
        <Plus className="size-4" />
        <span>{t('recentTransactions.addTransaction')}</span>
      </ButtonLink>
    </Card>
  );
};
