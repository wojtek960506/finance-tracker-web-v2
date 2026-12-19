import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useMemo, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';

import { useSettingsStore } from '@store/settings-store';
import { getTransactionsReturnTo } from '@transactions/utils';

import { bulkTransactionFormSchema } from '../schemas';
import type { BulkTransactionFormValues, BulkTransactionKindValue } from '../types';
import { getDefaultBulkTransactionRowValues } from '../utils';

import { useBulkDiscardModal } from './use-bulk-discard-modal';
import { useBulkRowActions } from './use-bulk-row-actions';
import { useBulkRowFocus } from './use-bulk-row-focus';
import { useBulkSelectOptions } from './use-bulk-select-options';
import { useBulkSubmit } from './use-bulk-submit';

export const useCreateBulkTransaction = () => {
  const location = useLocation();
  const returnTo = getTransactionsReturnTo(location.state);
  const baseCurrency = useSettingsStore((state) => state.baseCurrency);
  const [createInstrumentRowIndex, setCreateInstrumentRowIndex] = useState<number | null>(
    null,
  );

  const form = useForm<BulkTransactionFormValues>({
    resolver: zodResolver(bulkTransactionFormSchema),
    defaultValues: {
      rows: [getDefaultBulkTransactionRowValues(baseCurrency)],
    },
  });

  const [rowKinds, setRowKinds] = useState<BulkTransactionKindValue[]>(['']);

  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: 'rows',
  });

  const meaningfulRowsCount = useMemo(
    () => rowKinds.filter((kind) => kind !== '').length,
    [rowKinds],
  );

  const { registerKindSelectTrigger, setPendingKindFocusRowIndex } = useBulkRowFocus(
    fields.length,
  );

  const { appendRow, duplicateLastRow, setRowKind, deleteRow } = useBulkRowActions({
    form,
    baseCurrency,
    append,
    remove,
    replace,
    setRowKinds,
    setPendingKindFocusRowIndex,
  });

  const {
    isDiscardModalOpen,
    setIsDiscardModalOpen,
    cancelButtonRef,
    handleCancel,
    handleConfirmDiscard,
  } = useBulkDiscardModal({
    meaningfulRowsCount,
    returnTo,
  });

  const { isPending, onSubmit } = useBulkSubmit({
    form,
    returnTo,
  });

  const selectOptions = useBulkSelectOptions();

  const handleOpenCreateInstrumentModal = useCallback((index: number) => {
    setCreateInstrumentRowIndex(index);
  }, []);

  const handleCreateInstrumentSuccess = (instrumentId: string) => {
    if (createInstrumentRowIndex !== null) {
      form.setValue(
        `rows.${createInstrumentRowIndex}.investmentValues.instrumentId`,
        instrumentId,
        { shouldDirty: true, shouldValidate: true },
      );
    }
  };

  return {
    form,
    fields,
    rowKinds,
    meaningfulRowsCount,
    isPending,
    isDiscardModalOpen,
    setIsDiscardModalOpen,
    cancelButtonRef,
    createInstrumentRowIndex,
    setCreateInstrumentRowIndex,
    registerKindSelectTrigger,
    appendRow,
    duplicateLastRow,
    setRowKind,
    deleteRow,
    onSubmit,
    handleCancel,
    handleConfirmDiscard,
    handleOpenCreateInstrumentModal,
    handleCreateInstrumentSuccess,
    selectOptions,
  };
};
