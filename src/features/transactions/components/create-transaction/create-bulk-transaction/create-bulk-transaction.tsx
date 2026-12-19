import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { CreateInstrumentModal } from '@features/investments/components/instruments';
import { Card } from '@shared/ui';
import { preventImplicitFormSubmit } from '@transactions/components/transaction-forms';

import { BulkTransactionDiscardModal } from './bulk-transaction-discard-modal';
import { BulkTransactionFormActions } from './bulk-transaction-form-actions';
import { BulkTransactionRow } from './bulk-transaction-row';
import { BULK_DESCRIPTIONS_DATALIST_ID } from './consts';
import { useCreateBulkTransaction } from './use-create-bulk-transaction';

export const CreateBulkTransaction = () => {
  const { t } = useTranslation('transactions');
  const {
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
  } = useCreateBulkTransaction();

  const handleAddRow = useCallback(() => {
    appendRow();
  }, [appendRow]);

  const isLastRowEmpty = (rowKinds[rowKinds.length - 1] ?? '') === '';

  return (
    <Card className="flex max-h-full min-h-0 w-full flex-col gap-3 overflow-hidden">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold sm:text-lg">
          {t('bulkTransactionPageTitle')}
        </h2>
      </div>

      <form
        className="flex min-h-0 flex-1 flex-col gap-2"
        onKeyDown={preventImplicitFormSubmit}
        onSubmit={onSubmit}
      >
        <div className="scrollbar-track-modal min-h-0 flex-1 overflow-y-auto pr-1">
          <div className="flex flex-col gap-2">
            {fields.map((field, index) => {
              const kind = rowKinds[index] ?? '';
              const previousRowKind = index > 0 ? (rowKinds[index - 1] ?? '') : null;
              const showLabels = index === 0 || previousRowKind !== kind;

              return (
                <BulkTransactionRow
                  key={field.id}
                  form={form}
                  index={index}
                  kind={kind}
                  selectOptions={selectOptions}
                  isDeleteDisabled={fields.length === 1 && kind === ''}
                  showLabels={showLabels}
                  registerKindSelectTrigger={registerKindSelectTrigger(index)}
                  onSetRowKind={setRowKind}
                  onDeleteRow={deleteRow}
                  onAddNewInstrument={handleOpenCreateInstrumentModal}
                />
              );
            })}
          </div>
        </div>

        <BulkTransactionFormActions
          onAddRow={handleAddRow}
          onDuplicateLastRow={duplicateLastRow}
          onCancel={handleCancel}
          isPending={isPending}
          isRowAdditionDisabled={isLastRowEmpty}
          isSubmitDisabled={isPending || meaningfulRowsCount === 0}
          cancelButtonRef={cancelButtonRef}
        />
      </form>

      <BulkTransactionDiscardModal
        isOpen={isDiscardModalOpen}
        onClose={() => setIsDiscardModalOpen(false)}
        onConfirm={handleConfirmDiscard}
        meaningfulRowsCount={meaningfulRowsCount}
        restoreFocusRef={cancelButtonRef}
      />

      <CreateInstrumentModal
        isOpen={createInstrumentRowIndex !== null}
        onClose={() => setCreateInstrumentRowIndex(null)}
        onSuccess={handleCreateInstrumentSuccess}
      />

      <datalist id={BULK_DESCRIPTIONS_DATALIST_ID}>
        {selectOptions.descriptionSuggestions.map((item) => (
          <option key={item.description} value={item.description} />
        ))}
      </datalist>
    </Card>
  );
};
