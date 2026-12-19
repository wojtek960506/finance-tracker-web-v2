import { Trash2 } from 'lucide-react';
import { memo, useCallback } from 'react';
import { type UseFormReturn, useFormState } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button } from '@shared/ui';
import { FieldError } from '@transactions/components/transaction-forms';

import { BulkTransactionKindField } from './bulk-transaction-kind-field';
import { ExchangeRowFields } from './exchange-row-fields';
import { InvestmentRowFields } from './investment-row-fields';
import { StandardRowFields } from './standard-row-fields';
import { TransferRowFields } from './transfer-row-fields';
import type { BulkTransactionFormValues, BulkTransactionKind } from './types';
import type { BulkSelectOptions } from './use-create-bulk-transaction';
import { getDeleteActionLabel } from './utils';

type BulkTransactionRowProps = {
  form: UseFormReturn<BulkTransactionFormValues>;
  index: number;
  kind: BulkTransactionKind | '';
  selectOptions: BulkSelectOptions;
  isDeleteDisabled: boolean;
  showLabels: boolean;
  registerKindSelectTrigger: (node: HTMLButtonElement | null) => void;
  onSetRowKind: (index: number, kind: BulkTransactionKind) => void;
  onDeleteRow: (index: number) => void;
  onAddNewInstrument: (index: number) => void;
};

export const BulkTransactionRow = memo(
  ({
    form,
    index,
    kind,
    selectOptions,
    isDeleteDisabled,
    showLabels,
    registerKindSelectTrigger,
    onSetRowKind,
    onDeleteRow,
    onAddNewInstrument,
  }: BulkTransactionRowProps) => {
    const { t } = useTranslation('transactions');
    const { errors } = useFormState({
      control: form.control,
      name: `rows.${index}.kind`,
    });
    const kindError = errors.rows?.[index]?.kind?.message;

    const handleSetRowKind = useCallback(
      (nextKind: BulkTransactionKind) => onSetRowKind(index, nextKind),
      [index, onSetRowKind],
    );

    const handleDeleteRow = useCallback(() => onDeleteRow(index), [index, onDeleteRow]);

    const handleAddNewInstrument = useCallback(
      () => onAddNewInstrument(index),
      [index, onAddNewInstrument],
    );

    const renderRowFields = () => {
      switch (kind) {
        case 'standard':
          return (
            <StandardRowFields
              form={form}
              index={index}
              showLabels={showLabels}
              selectOptions={selectOptions}
            />
          );
        case 'transfer':
          return (
            <TransferRowFields
              form={form}
              index={index}
              showLabels={showLabels}
              selectOptions={selectOptions}
            />
          );
        case 'exchange':
          return (
            <ExchangeRowFields
              form={form}
              index={index}
              showLabels={showLabels}
              selectOptions={selectOptions}
            />
          );
        case 'investment':
          return (
            <InvestmentRowFields
              form={form}
              index={index}
              showLabels={showLabels}
              selectOptions={selectOptions}
              onAddNewInstrument={handleAddNewInstrument}
            />
          );
        default:
          return null;
      }
    };

    return (
      <div className="overflow-x-auto rounded-xl border border-fg/10 bg-bg/30 p-2">
        <div className="flex min-w-max items-stretch gap-2">
          <div className="flex self-stretch flex-col">
            <Button
              type="button"
              variant="ghost"
              className="my-auto rounded-lg px-2 text-text-muted"
              onClick={handleDeleteRow}
              aria-label={getDeleteActionLabel(index)}
              disabled={isDeleteDisabled}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </div>
          <div className="space-y-1">
            <BulkTransactionKindField
              index={index}
              kind={kind}
              showLabel={showLabels && !(kind === '' && index > 0)}
              triggerRef={registerKindSelectTrigger}
              setKind={handleSetRowKind}
            />
            {kindError && <FieldError message={t(kindError)} />}
          </div>
          {renderRowFields()}
        </div>
      </div>
    );
  },
);

BulkTransactionRow.displayName = 'BulkTransactionRow';
