import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { getCurrencies } from '@features/currencies/api';
import { getInstruments, type InvestmentInstrument } from '@features/investments/api';
import { getNamedResources } from '@named-resources/api';
import {
  getTransactionDescriptions,
  type TransactionDescriptionSuggestion,
} from '@transactions/api';
import {
  type CurrencyOption,
  type PreloadedNamedResourceOptions,
} from '@transactions/components/shared';
import { groupAndSortNamedResources } from '@transactions/components/shared/named-resource-select-field/utils';
import { EXCHANGE_CATEGORY, TRANSFER_CATEGORY } from '@transactions/consts';

const EXCLUDED_STANDARD_CATEGORIES = [TRANSFER_CATEGORY, EXCHANGE_CATEGORY];

export type BulkSelectOptions = {
  currencies: CurrencyOption[];
  isCurrenciesLoading: boolean;
  categories: PreloadedNamedResourceOptions;
  paymentMethods: PreloadedNamedResourceOptions;
  accounts: PreloadedNamedResourceOptions;
  instruments: InvestmentInstrument[];
  isInstrumentsLoading: boolean;
  descriptionSuggestions: TransactionDescriptionSuggestion[];
  descriptionSuggestionMap: Map<string, TransactionDescriptionSuggestion>;
};

export const useBulkSelectOptions = (): BulkSelectOptions => {
  const { t: tNamedResources, i18n } = useTranslation('namedResources');

  const { data: currencies = [], isLoading: isCurrenciesLoading } = useQuery({
    queryKey: ['currencies'],
    queryFn: async () => await getCurrencies(),
  });

  const { data: rawCategories = [], isLoading: isCategoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => await getNamedResources('categories'),
  });

  const { data: rawPaymentMethods = [], isLoading: isPaymentMethodsLoading } = useQuery({
    queryKey: ['paymentMethods'],
    queryFn: async () => await getNamedResources('paymentMethods'),
  });

  const { data: rawAccounts = [], isLoading: isAccountsLoading } = useQuery({
    queryKey: ['accounts'],
    queryFn: async () => await getNamedResources('accounts'),
  });

  const { data: instruments = [], isLoading: isInstrumentsLoading } = useQuery({
    queryKey: ['instruments'],
    queryFn: async () => await getInstruments(),
  });

  const { data: descriptionSuggestions = [] } = useQuery({
    queryKey: ['transaction-descriptions'],
    queryFn: async () => await getTransactionDescriptions(),
    staleTime: 5 * 60 * 1000,
  });

  const descriptionSuggestionMap = useMemo(() => {
    const map = new Map<string, TransactionDescriptionSuggestion>();
    for (const suggestion of descriptionSuggestions) {
      const key = suggestion.description.trim().toLowerCase();
      if (key && !map.has(key)) {
        map.set(key, suggestion);
      }
    }
    return map;
  }, [descriptionSuggestions]);

  const language = i18n?.language;

  const collator = useMemo(
    () =>
      new Intl.Collator(language, {
        sensitivity: 'base',
        numeric: true,
      }),
    [language],
  );

  const categories = useMemo(
    () => ({
      ...groupAndSortNamedResources({
        resources: rawCategories,
        includeSystem: true,
        excludedSystemNames: EXCLUDED_STANDARD_CATEGORIES,
        collator,
        tNamedResources,
      }),
      isLoading: isCategoriesLoading,
    }),
    [collator, isCategoriesLoading, rawCategories, tNamedResources],
  );

  const paymentMethods = useMemo(
    () => ({
      ...groupAndSortNamedResources({
        resources: rawPaymentMethods,
        includeSystem: true,
        collator,
        tNamedResources,
      }),
      isLoading: isPaymentMethodsLoading,
    }),
    [collator, isPaymentMethodsLoading, rawPaymentMethods, tNamedResources],
  );

  const accounts = useMemo(
    () => ({
      ...groupAndSortNamedResources({
        resources: rawAccounts,
        includeSystem: true,
        collator,
        tNamedResources,
      }),
      isLoading: isAccountsLoading,
    }),
    [collator, isAccountsLoading, rawAccounts, tNamedResources],
  );

  return useMemo(
    () => ({
      currencies,
      isCurrenciesLoading,
      categories,
      paymentMethods,
      accounts,
      instruments,
      isInstrumentsLoading,
      descriptionSuggestions,
      descriptionSuggestionMap,
    }),
    [
      accounts,
      categories,
      currencies,
      descriptionSuggestionMap,
      descriptionSuggestions,
      instruments,
      isCurrenciesLoading,
      isInstrumentsLoading,
      paymentMethods,
    ],
  );
};
