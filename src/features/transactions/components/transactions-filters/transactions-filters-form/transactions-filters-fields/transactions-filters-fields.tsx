import clsx from 'clsx';

import { AmountRangeFields } from '../amount-range-fields';
import { CurrencyField } from '../currency-field';
import { DateRangeFields } from '../date-range-fields';
import { NamedResourceFilterField } from '../named-resource-field';
import { TransactionTypeField } from '../transaction-type-field';

export const TransactionsFiltersFields = () => {
  return (
    <div
      className={clsx(
        'scrollbar-track-modal grid min-h-0 min-w-0 gap-3 overflow-y-auto px-[2px] sm:gap-4',
        'transactions-filters-form-container',
      )}
    >
      <DateRangeFields />
      <AmountRangeFields />
      <TransactionTypeField />
      <CurrencyField />
      <NamedResourceFilterField kind="categories" includeSystem />
      <NamedResourceFilterField kind="paymentMethods" />
      <NamedResourceFilterField kind="accounts" />
    </div>
  );
};
