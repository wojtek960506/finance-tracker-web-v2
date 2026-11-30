import type { DashboardTransactionResponse } from '@dashboard/api';
import clsx from 'clsx';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { useLanguage } from '@shared/hooks';
import { TransactionKindIcon } from '@transactions/components/shared';
import { getTransactionKind } from '@transactions/consts';
import { getTransactionAmountPresentation } from '@transactions/utils/transaction-amount';
import { Badge } from '@ui';

export type RecentTransactionRowProps = {
  transaction: DashboardTransactionResponse;
};

export const RecentTransactionRow = ({ transaction }: RecentTransactionRowProps) => {
  const { t } = useTranslation('transactions');
  const { language } = useLanguage();
  const transactionKind = getTransactionKind(transaction);
  const amountPresentation = getTransactionAmountPresentation({
    ...transaction,
    language,
  });

  const formattedDate = new Date(transaction.date).toLocaleDateString(language, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <li>
      <Link
        to={`/transactions/${transaction.id}`}
        data-testid={`recent-transaction-row-${transaction.id}`}
        className={clsx(
          'group flex items-center justify-between gap-3 p-3 sm:p-4',
          'rounded-xl sm:rounded-2xl border border-card-border/60 bg-modal-bg',
          'transition-all duration-150 hover:border-fg/40 hover:bg-card-border/10',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg',
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={clsx(
              'flex size-8 shrink-0 items-center justify-center rounded-lg',
              'border border-fg/30 bg-bg text-text-muted shadow-xs sm:size-9',
            )}
            aria-label={t(`${transactionKind}Transaction`)}
            title={t(`${transactionKind}Transaction`)}
          >
            <TransactionKindIcon kind={transactionKind} aria-hidden />
          </span>

          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-sm font-semibold text-fg sm:text-base">
              {transaction.description || t(`${transactionKind}Transaction`)}
            </span>

            <div className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
              <span>{formattedDate}</span>
              {transaction.category && (
                <>
                  <span>•</span>
                  <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                    {transaction.category.name}
                  </Badge>
                </>
              )}
              {transaction.account && (
                <>
                  <span>•</span>
                  <span className="hidden truncate sm:inline">
                    {transaction.account.name}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span
            className={clsx(
              'text-sm font-semibold tracking-tight sm:text-base',
              amountPresentation.valueClassName,
            )}
          >
            {amountPresentation.formattedAmount}
          </span>
          <ArrowRight
            className={clsx(
              'size-4 text-text-muted transition-transform duration-150',
              'group-hover:translate-x-0.5 group-hover:text-fg',
            )}
          />
        </div>
      </Link>
    </li>
  );
};
