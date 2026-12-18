import { buildTransactionFiltersSearchParams } from '@transactions/utils/transactions-query';

import type { TransactionFilters, TransactionTotalsResponse } from '../types';

import { api } from '@/shared/api';

export const getTransactionTotals = async (
  filters: TransactionFilters = {},
  baseCurrency?: string,
): Promise<TransactionTotalsResponse> => {
  const params = buildTransactionFiltersSearchParams(filters);
  const normalizedBaseCurrency = baseCurrency?.trim().toUpperCase();

  if (normalizedBaseCurrency) {
    params.set('baseCurrency', normalizedBaseCurrency);
  }

  const query = params.toString();
  const url = query ? `/transactions/totals?${query}` : '/transactions/totals';
  const res = await api.get<TransactionTotalsResponse>(url);

  return res.data;
};
