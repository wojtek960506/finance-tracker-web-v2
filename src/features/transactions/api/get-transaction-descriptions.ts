import { api } from '@shared/api';

import type { TransactionDescriptionSuggestion } from './types';

export const getTransactionDescriptions = async (): Promise<
  TransactionDescriptionSuggestion[]
> => {
  const res = await api.get<TransactionDescriptionSuggestion[]>(
    '/transactions/descriptions',
  );
  return res.data;
};
