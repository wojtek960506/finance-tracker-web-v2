import { type Dispatch, type SetStateAction, useCallback } from 'react';
import type { UseFieldArrayReturn, UseFormReturn } from 'react-hook-form';

import type {
  BulkTransactionFormValues,
  BulkTransactionKind,
  BulkTransactionKindValue,
} from '../types';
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
  baseCurrency: string;
  append: UseFieldArrayReturn<BulkTransactionFormValues, 'rows'>['append'];
  remove: UseFieldArrayReturn<BulkTransactionFormValues, 'rows'>['remove'];
  replace: UseFieldArrayReturn<BulkTransactionFormValues, 'rows'>['replace'];
  setRowKinds: Dispatch<SetStateAction<BulkTransactionKindValue[]>>;
  setPendingKindFocusRowIndex: (index: number | null) => void;
};

export const useBulkRowActions = ({
  form,
  baseCurrency,
  append,
  remove,
  replace,
  setRowKinds,
  setPendingKindFocusRowIndex,
}: UseBulkRowActionsProps) => {
  const appendRow = useCallback(
    (rowValues = getDefaultBulkTransactionRowValues(baseCurrency)) => {
      const nextRowIndex = form.getValues('rows').length;
      append(rowValues, { shouldFocus: false });
      setRowKinds((prev) => [...prev, rowValues.kind]);
      setPendingKindFocusRowIndex(nextRowIndex);
    },
    [append, baseCurrency, form, setPendingKindFocusRowIndex, setRowKinds],
  );

  const duplicateLastRow = useCallback(() => {
    const currentRows = form.getValues('rows');
    const lastRow =
      currentRows[currentRows.length - 1] ??
      getDefaultBulkTransactionRowValues(baseCurrency);

    append(cloneBulkTransactionRowValues(lastRow), { shouldFocus: false });
    setRowKinds((prev) => [...prev, lastRow.kind]);
    setPendingKindFocusRowIndex(currentRows.length);
  }, [append, baseCurrency, form, setPendingKindFocusRowIndex, setRowKinds]);

  const setRowKind = useCallback(
    (index: number, kind: BulkTransactionKind) => {
      const currentRow = form.getValues(`rows.${index}`);
      const date = getBulkTransactionRowDate(currentRow);
      const setOptions = {
        shouldDirty: true,
        shouldValidate: form.formState.isSubmitted,
      };

      form.setValue(`rows.${index}.kind`, kind, setOptions);

      switch (kind) {
        case 'standard':
          form.setValue(
            `rows.${index}.standardValues`,
            { ...getBulkStandardTransactionFormValues(baseCurrency), date },
            setOptions,
          );
          break;
        case 'transfer':
          form.setValue(
            `rows.${index}.transferValues`,
            { ...getBulkTransferTransactionFormValues(baseCurrency), date },
            setOptions,
          );
          break;
        case 'exchange':
          form.setValue(
            `rows.${index}.exchangeValues`,
            { ...getBulkExchangeTransactionFormValues(), date },
            setOptions,
          );
          break;
        case 'investment':
          form.setValue(
            `rows.${index}.investmentValues`,
            { ...getBulkInvestmentTransactionFormValues(baseCurrency), date },
            setOptions,
          );
          break;
      }

      setRowKinds((prev) => prev.map((item, i) => (i === index ? kind : item)));
    },
    [baseCurrency, form, setRowKinds],
  );

  const deleteRow = useCallback(
    (index: number) => {
      if (form.getValues('rows').length === 1) {
        replace([getDefaultBulkTransactionRowValues(baseCurrency)]);
        setRowKinds(['']);
        return;
      }

      remove(index);
      setRowKinds((prev) => prev.filter((_, i) => i !== index));
    },
    [baseCurrency, form, remove, replace, setRowKinds],
  );

  return {
    appendRow,
    duplicateLastRow,
    setRowKind,
    deleteRow,
  };
};
