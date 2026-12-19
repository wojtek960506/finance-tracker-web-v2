import { useQuery } from '@tanstack/react-query';
import clsx from 'clsx';

import { getCurrencies } from '@features/currencies/api';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';

export type CurrencyOption = {
  code: string;
  name: string;
};

type CurrencySelectFieldProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder: string;
  emptyMessage: string;
  showClear?: boolean;
  className?: string;
  options?: CurrencyOption[];
  isLoading?: boolean;
};

export const CurrencySelectField = ({
  value,
  onChange,
  placeholder,
  searchPlaceholder,
  emptyMessage,
  showClear = true,
  className,
  options,
  isLoading: isLoadingProp,
}: CurrencySelectFieldProps) => {
  const hasPreloadedOptions = options !== undefined;
  const { data = [], isLoading: isQueryLoading } = useQuery({
    queryKey: ['currencies'],
    queryFn: async () => await getCurrencies(),
    enabled: !hasPreloadedOptions,
  });
  const items = options ?? data;
  const isLoading = isLoadingProp ?? (hasPreloadedOptions ? false : isQueryLoading);
  const selectedCurrency = items.find((currency) => currency.code === value) ?? null;
  const formatCurrencyLabel = (currency: CurrencyOption) =>
    `${currency.code} ${currency.name}`;

  return (
    <Combobox<CurrencyOption>
      items={items}
      value={selectedCurrency}
      disabled={isLoading}
      itemToStringLabel={formatCurrencyLabel}
      itemToStringValue={formatCurrencyLabel}
      onValueChange={(currency) => onChange(currency?.code ?? '')}
    >
      <ComboboxInput
        className={clsx('w-full', className)}
        placeholder={isLoading ? 'Loading...' : searchPlaceholder || placeholder}
        disabled={isLoading}
        showClear={showClear}
      />
      <ComboboxContent>
        <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
        <ComboboxList>
          {(currency) => (
            <ComboboxItem key={currency.code} value={currency}>
              <span className="flex items-center gap-2">
                <span>{currency.code}</span>
                <span className="text-xs text-text-muted">{currency.name}</span>
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
};
