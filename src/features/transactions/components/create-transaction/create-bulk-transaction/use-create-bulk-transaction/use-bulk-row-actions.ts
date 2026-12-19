import { useCallback } from 'react';
import type { UseFieldArrayReturn, UseFormReturn } from 'react-hook-form';

import type { BulkTransactionFormValues, BulkTransactionKind } from '../types';
import {
  cloneBulkTransactionRowValues,
  getBulkExchangeTransactionFormValues,
  getBulkInvestmentTransactionFormValues,
  getBulkStandardTransactionFormValues,
  getBulkTransactionRowDate,
  getBulkTransferTransactionFormValues,
  getDefaultBulkTransactionRowValues,
} from '../utils';

type UseBulkRowActionsProps = {
  form: UseFormReturn<BulkTransactionFormValues>;
  append: UseFieldArrayReturn<BulkTransactionFormValues, 'rows'>['append'];
  remove: UseFieldArrayReturn<BulkTransactionFormValues, 'rows'>['remove'];
  replace: UseFieldArrayReturn<BulkTransactionFormValues, 'rows'>['replace'];
  setPendingKindFocusRowIndex: (index: number | null) => void;
};

export const useBulkRowActions = ({
  form,
  append,
  remove,
  replace,
  setPendingKindFocusRowIndex,
}: UseBulkRowActionsProps) => {
  const appendRow = useCallback(
    (rowValues = getDefaultBulkTransactionRowValues()) => {
      const nextRowIndex = form.getValues('rows').length;
      append(rowValues);
      setPendingKindFocusRowIndex(nextRowIndex);
    },
    [append, form, setPendingKindFocusRowIndex],
  );

  const duplicateLastRow = useCallback(() => {
    const currentRows = form.getValues('rows');
    const lastRow =
      currentRows[currentRows.length - 1] ?? getDefaultBulkTransactionRowValues();

    append(cloneBulkTransactionRowValues(lastRow));
    setPendingKindFocusRowIndex(currentRows.length);
  }, [append, form, setPendingKindFocusRowIndex]);

  const setRowKind = useCallback(
    (index: number, kind: BulkTransactionKind) => {
      const currentRow = form.getValues(`rows.${index}`);
      const date = getBulkTransactionRowDate(currentRow);

      form.setValue(
        `rows.${index}`,
        {
          ...getDefaultBulkTransactionRowValues(),
          kind,
          standardValues: {
            ...getBulkStandardTransactionFormValues(),
            date,
          },
          transferValues: {
            ...getBulkTransferTransactionFormValues(),
            date,
          },
          exchangeValues: {
            ...getBulkExchangeTransactionFormValues(),
            date,
          },
          investmentValues: {
            ...getBulkInvestmentTransactionFormValues(),
            date,
          },
        },
        { shouldDirty: true, shouldValidate: form.formState.isSubmitted },
      );
    },
    [form],
  );

  const deleteRow = useCallback(
    (index: number) => {
      if (form.getValues('rows').length === 1) {
        replace([getDefaultBulkTransactionRowValues()]);
        return;
      }

      remove(index);
    },
    [form, remove, replace],
  );

  return {
    appendRow,
    duplicateLastRow,
    setRowKind,
    deleteRow,
  };
};
