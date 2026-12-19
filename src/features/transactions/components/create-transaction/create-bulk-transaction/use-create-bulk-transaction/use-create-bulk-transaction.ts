import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useMemo, useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useLocation } from 'react-router-dom';

import { getTransactionsReturnTo } from '@transactions/utils';

import { bulkTransactionFormSchema } from '../schemas';
import type { BulkTransactionFormValues } from '../types';
import { getDefaultBulkTransactionRowValues } from '../utils';

import { useBulkDiscardModal } from './use-bulk-discard-modal';
import { useBulkRowActions } from './use-bulk-row-actions';
import { useBulkRowFocus } from './use-bulk-row-focus';
import { useBulkSelectOptions } from './use-bulk-select-options';
import { useBulkSubmit } from './use-bulk-submit';

export const useCreateBulkTransaction = () => {
  const location = useLocation();
  const returnTo = getTransactionsReturnTo(location.state);
  const [createInstrumentRowIndex, setCreateInstrumentRowIndex] = useState<number | null>(
    null,
  );

  const form = useForm<BulkTransactionFormValues>({
    resolver: zodResolver(bulkTransactionFormSchema),
    defaultValues: {
      rows: [getDefaultBulkTransactionRowValues()],
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: 'rows',
  });

  const kindFieldNames = useMemo(
    () => fields.map((_, index) => `rows.${index}.kind` as const),
    [fields],
  );

  const watchedKinds = useWatch({
    control: form.control,
    name: kindFieldNames,
  });

  const rowKinds = useMemo(
    () => fields.map((field, index) => watchedKinds?.[index] ?? field.kind ?? ''),
    [fields, watchedKinds],
  );

  const meaningfulRowsCount = useMemo(
    () => rowKinds.filter((kind) => kind !== '').length,
    [rowKinds],
  );

  const { registerKindSelectTrigger, setPendingKindFocusRowIndex } = useBulkRowFocus(
    fields.length,
  );

  const { appendRow, duplicateLastRow, setRowKind, deleteRow } = useBulkRowActions({
    form,
    append,
    remove,
    replace,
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
