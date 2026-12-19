import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { forwardRef } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useSettingsStore } from '@store/settings-store';
import { createTestQueryClient } from '@test-utils/create-test-query-client';

import { CreateBulkTransaction } from './create-bulk-transaction';

const mocks = vi.hoisted(() => ({
  createBulkTransactions: vi.fn(),
  getTransactionDescriptions: vi.fn(),
  location: { state: undefined as { returnTo: string } | undefined },
  navigate: vi.fn(),
  normalizeApiError: vi.fn(),
  pushToast: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => mocks.navigate,
  useLocation: () => mocks.location,
}));

vi.mock('@transactions/api', () => ({
  createBulkTransactions: (...args: unknown[]) => mocks.createBulkTransactions(...args),
  getTransactionDescriptions: (...args: unknown[]) =>
    mocks.getTransactionDescriptions(...args),
}));

vi.mock('@shared/api/api-error', () => ({
  normalizeApiError: (error: unknown) => mocks.normalizeApiError(error),
}));

vi.mock('@store/toast-store', () => ({
  useToastStore: (selector: (state: { pushToast: typeof mocks.pushToast }) => unknown) =>
    selector({ pushToast: mocks.pushToast }),
}));

vi.mock('@features/investments/components/instruments', () => ({
  InstrumentSelectField: ({
    value,
    onChange,
    onAddNewInstrument,
  }: {
    value: string;
    onChange: (value: string) => void;
    onAddNewInstrument?: () => void;
  }) => (
    <div>
      <input
        aria-label="investmentInstrument"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {onAddNewInstrument ? (
        <button type="button" onClick={onAddNewInstrument}>
          quickAdd
        </button>
      ) : null}
    </div>
  ),
  CreateInstrumentModal: ({
    isOpen,
    onClose,
    onSuccess,
  }: {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (id: string) => void;
  }) =>
    isOpen ? (
      <div data-testid="create-instrument-modal">
        <button
          type="button"
          onClick={() => {
            onSuccess('inst-999');
            onClose();
          }}
        >
          confirm-create-instrument
        </button>
        <button type="button" onClick={onClose}>
          cancel-create-instrument
        </button>
      </div>
    ) : null,
}));

vi.mock('@shared/ui', async () => {
  const actual = await vi.importActual<typeof import('@shared/ui')>('@shared/ui');

  return {
    ...actual,
    DateInput: ({
      value,
      onChange,
      className,
    }: {
      value: string;
      onChange: (value: string) => void;
      className?: string;
    }) => (
      <input
        aria-label={className || 'date-input'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    ),
  };
});

vi.mock('@transactions/components/shared', () => ({
  CurrencySelectField: ({
    value,
    onChange,
    placeholder,
  }: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
  }) => (
    <input
      aria-label={placeholder || undefined}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  ),
  NamedResourceSelectField: ({
    value,
    onChange,
    placeholder,
  }: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
  }) => (
    <input
      aria-label={placeholder || undefined}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  ),
  TransactionActionModal: ({
    isOpen,
    title,
    cancelLabel,
    confirmLabel,
    onClose,
    onConfirm,
    children,
  }: {
    isOpen: boolean;
    title: string;
    cancelLabel: string;
    confirmLabel: string;
    onClose: () => void;
    onConfirm: () => void;
    children: any;
  }) =>
    isOpen ? (
      <div>
        <h2>{title}</h2>
        <div>{children}</div>
        <button type="button" onClick={onClose}>
          {cancelLabel}
        </button>
        <button type="button" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    ) : null,
  TransactionBackButton: ({ label, to }: { label: string; to: string }) => (
    <button type="button" data-to={to}>
      {label}
    </button>
  ),
}));

vi.mock('@/components/ui/number-input', () => ({
  NumberInput: ({
    value,
    onValueChange,
  }: {
    value: string;
    onValueChange: (value: string) => void;
  }) => (
    <input
      aria-label="number-input"
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
    />
  ),
}));

vi.mock('@/components/ui/select', () => ({
  Select: ({
    value,
    onValueChange,
    children,
  }: {
    value?: string;
    onValueChange?: (value: string) => void;
    children: any;
  }) => {
    const items: Array<{ value: string; label: any }> = [];
    const trigger = Array.isArray(children)
      ? children.find((child: any) => child?.type?.displayName === 'MockSelectTrigger')
      : null;
    const content = Array.isArray(children)
      ? children.find((child: any) => child?.type?.displayName === 'MockSelectContent')
      : null;

    if (content?.props?.children) {
      const contentChildren = Array.isArray(content.props.children)
        ? content.props.children
        : [content.props.children];

      for (const child of contentChildren) {
        if (!child) continue;
        items.push({ value: child.props.value, label: child.props.children });
      }
    }

    return (
      <div>
        {trigger}
        <select
          aria-label={trigger?.props?.['aria-label']}
          value={value}
          onChange={(event) => onValueChange?.(event.target.value)}
        >
          <option value="">
            {trigger?.props?.children?.props?.['data-placeholder'] ??
              trigger?.props?.children?.props?.placeholder}
          </option>
          {items.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
    );
  },
  SelectTrigger: Object.assign(
    forwardRef<
      HTMLButtonElement,
      {
        children: any;
        'aria-label'?: string;
      }
    >(({ children, 'aria-label': ariaLabel }, ref) => (
      <button
        ref={ref}
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        data-testid={`mock-select-trigger-${ariaLabel}`}
      >
        {children}
      </button>
    )),
    { displayName: 'MockSelectTrigger' },
  ),
  SelectValue: Object.assign(
    ({ placeholder }: { placeholder?: string }) => (
      <span data-placeholder={placeholder}>{placeholder}</span>
    ),
    { displayName: 'MockSelectValue' },
  ),
  SelectContent: Object.assign(
    ({ children }: { children: any }) => <div>{children}</div>,
    { displayName: 'MockSelectContent' },
  ),
  SelectItem: ({ value, children }: { value: string; children: any }) => (
    <option value={value}>{children}</option>
  ),
}));

describe('CreateBulkTransaction', () => {
  beforeEach(() => {
    mocks.location.state = undefined;
    useSettingsStore.setState({ baseCurrency: '' });
    vi.clearAllMocks();
    mocks.getTransactionDescriptions.mockResolvedValue([]);
  });

  it('starts with one row, adds another row, and allows quick deletion', async () => {
    const user = userEvent.setup();
    const client = createTestQueryClient();

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    expect(screen.getByText('bulkTransactionPageTitle')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /delete-row-/ })).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'addTransactionRow' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'duplicateLastRow' })).toBeDisabled();

    await user.selectOptions(
      screen.getAllByRole('combobox', { name: 'transactionKind' })[0],
      'standard',
    );

    expect(screen.getByRole('button', { name: 'addTransactionRow' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'duplicateLastRow' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'addTransactionRow' }));

    expect(screen.getAllByRole('button', { name: /delete-row-/ })).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: 'delete-row-2' }));

    expect(screen.getAllByRole('button', { name: /delete-row-/ })).toHaveLength(1);
  });

  it('focuses the new kind selector after adding or duplicating a row', async () => {
    const user = userEvent.setup();
    const client = createTestQueryClient();

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionKind' }),
      'standard',
    );
    await user.type(
      screen.getByLabelText(
        'h-10 sm:h-11 rounded-xl px-3 sm:px-4 text-base sm:text-lg h-9 text-sm',
      ),
      '2024-01-03',
    );
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionType' }),
      'expense',
    );
    await user.type(screen.getByRole('combobox', { name: 'description' }), 'Groceries');
    await user.type(screen.getByLabelText('number-input'), '10');
    await user.type(screen.getByLabelText('currency'), 'USD');

    await user.click(screen.getByRole('button', { name: 'addTransactionRow' }));

    await waitFor(() =>
      expect(screen.getAllByTestId('mock-select-trigger-transactionKind')).toHaveLength(
        2,
      ),
    );
    expect(screen.getAllByTestId('mock-select-trigger-transactionKind')[1]).toHaveFocus();

    const secondRowTransactionKind = screen.getAllByRole('combobox', {
      name: 'transactionKind',
    })[1];
    await user.selectOptions(secondRowTransactionKind, 'standard');

    const dateInputs = screen.getAllByLabelText(
      'h-10 sm:h-11 rounded-xl px-3 sm:px-4 text-base sm:text-lg h-9 text-sm',
    );
    await user.type(dateInputs[1], '2024-01-04');

    const descriptions = screen.getAllByRole('combobox', { name: 'description' });
    await user.type(descriptions[1], 'Copied groceries');

    const numberInputs = screen.getAllByLabelText('number-input');
    await user.type(numberInputs[1], '25');

    await user.type(screen.getAllByLabelText('currency')[1], 'EUR');

    await user.click(screen.getByRole('button', { name: 'duplicateLastRow' }));

    await waitFor(() =>
      expect(screen.getAllByTestId('mock-select-trigger-transactionKind')).toHaveLength(
        3,
      ),
    );
    expect(screen.getAllByTestId('mock-select-trigger-transactionKind')[2]).toHaveFocus();

    expect(screen.getAllByRole('combobox', { name: 'description' })[2]).toHaveValue(
      'Copied groceries',
    );
    expect(screen.getAllByLabelText('number-input')[2]).toHaveValue('25');
    expect(screen.getAllByLabelText('currency')[2]).toHaveValue('EUR');
  });

  it('navigates back to transaction kind selection on cancel when the draft is empty', async () => {
    const user = userEvent.setup();
    const client = createTestQueryClient();
    mocks.location.state = { returnTo: '/transactions?page=2' };

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'cancel' }));

    expect(mocks.navigate).toHaveBeenCalledWith('/transactions/new', {
      state: { returnTo: '/transactions?page=2' },
    });
  });

  it('asks for confirmation before canceling when the draft has selected rows', async () => {
    const user = userEvent.setup();
    const client = createTestQueryClient();

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionKind' }),
      'standard',
    );

    await user.click(screen.getByRole('button', { name: 'cancel' }));

    expect(screen.getByText('bulkTransactionDiscardModalTitle')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'bulkTransactionDiscardConfirmLabel' }),
    );

    expect(mocks.navigate).toHaveBeenCalledWith('/transactions/new', {
      state: { returnTo: '/transactions' },
    });
  });

  it('keeps the date when changing the transaction kind', async () => {
    const user = userEvent.setup();
    const client = createTestQueryClient();

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionKind' }),
      'standard',
    );

    const dateInput = screen.getByLabelText(
      'h-10 sm:h-11 rounded-xl px-3 sm:px-4 text-base sm:text-lg h-9 text-sm',
    );
    await user.type(dateInput, '2024-01-03');

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionKind' }),
      'transfer',
    );

    expect(
      screen.getByLabelText(
        'h-10 sm:h-11 rounded-xl px-3 sm:px-4 text-base sm:text-lg h-9 text-sm',
      ),
    ).toHaveValue('2024-01-03');
  });

  it('disables the row trash button only for an untouched single row', async () => {
    const user = userEvent.setup();
    const client = createTestQueryClient();

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    expect(screen.getByRole('button', { name: 'delete-row-1' })).toBeDisabled();

    await user.tab();

    expect(screen.getByRole('button', { name: 'delete-row-1' })).not.toHaveFocus();

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionKind' }),
      'standard',
    );

    expect(screen.getByRole('button', { name: 'delete-row-1' })).toBeEnabled();

    await user.tab({ shift: true });

    expect(screen.getByRole('button', { name: 'delete-row-1' })).toHaveFocus();
  });

  it('creates bulk transactions with one request and navigates back', async () => {
    const user = userEvent.setup();
    const client = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(client, 'invalidateQueries');
    const removeQueriesSpy = vi.spyOn(client, 'removeQueries');
    mocks.createBulkTransactions.mockResolvedValueOnce([{ id: 'tx-1' }]);

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionKind' }),
      'standard',
    );
    await user.type(
      screen.getByLabelText(
        'h-10 sm:h-11 rounded-xl px-3 sm:px-4 text-base sm:text-lg h-9 text-sm',
      ),
      '2024-01-03',
    );
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionType' }),
      'expense',
    );
    await user.type(screen.getByRole('combobox', { name: 'description' }), 'Groceries');
    await user.type(screen.getByLabelText('number-input'), '10');
    await user.type(screen.getByLabelText('currency'), 'USD');
    await user.click(screen.getByRole('button', { name: 'createTransactions' }));

    await waitFor(() =>
      expect(mocks.createBulkTransactions).toHaveBeenCalledWith({
        transactions: [
          {
            kind: 'standard',
            date: expect.any(String),
            description: 'Groceries',
            amount: 10,
            currency: 'USD',
            categoryId: undefined,
            paymentMethodId: undefined,
            accountId: undefined,
            transactionType: 'expense',
          },
        ],
      }),
    );
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({ queryKey: ['transactions'] });
    expect(mocks.pushToast).toHaveBeenCalledWith({
      variant: 'success',
      title: 'transactionsCreated',
    });
    expect(removeQueriesSpy).toHaveBeenCalledWith({ queryKey: ['transactions'] });
    expect(removeQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['transaction-totals'],
    });
    expect(mocks.navigate).toHaveBeenCalledWith('/transactions');
  });

  it('ignores empty placeholder rows when creating bulk transactions', async () => {
    const user = userEvent.setup();
    const client = createTestQueryClient();
    mocks.createBulkTransactions.mockResolvedValueOnce([{ id: 'tx-1' }]);

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionKind' }),
      'standard',
    );
    await user.type(
      screen.getByLabelText(
        'h-10 sm:h-11 rounded-xl px-3 sm:px-4 text-base sm:text-lg h-9 text-sm',
      ),
      '2024-01-03',
    );
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionType' }),
      'expense',
    );
    await user.type(screen.getByRole('combobox', { name: 'description' }), 'Groceries');
    await user.type(screen.getByLabelText('number-input'), '10');
    await user.type(screen.getByLabelText('currency'), 'USD');

    await user.click(screen.getByRole('button', { name: 'addTransactionRow' }));
    await user.click(screen.getByRole('button', { name: 'createTransactions' }));

    await waitFor(() =>
      expect(mocks.createBulkTransactions).toHaveBeenCalledWith({
        transactions: [
          {
            kind: 'standard',
            date: expect.any(String),
            description: 'Groceries',
            amount: 10,
            currency: 'USD',
            categoryId: undefined,
            paymentMethodId: undefined,
            accountId: undefined,
            transactionType: 'expense',
          },
        ],
      }),
    );
  });

  it('does not submit on Enter from a field, but still submits on the submit button', async () => {
    const user = userEvent.setup();
    const client = createTestQueryClient();
    mocks.createBulkTransactions.mockResolvedValueOnce([{ id: 'tx-1' }]);

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionKind' }),
      'standard',
    );
    await user.type(
      screen.getByLabelText(
        'h-10 sm:h-11 rounded-xl px-3 sm:px-4 text-base sm:text-lg h-9 text-sm',
      ),
      '2024-01-03',
    );
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionType' }),
      'expense',
    );
    const descriptionField = screen.getByRole('combobox', { name: 'description' });
    await user.type(descriptionField, 'Groceries');
    await user.type(screen.getByLabelText('number-input'), '10');
    await user.type(screen.getByLabelText('currency'), 'USD');

    await user.click(descriptionField);
    await user.keyboard('{Enter}');

    expect(mocks.createBulkTransactions).not.toHaveBeenCalled();

    const submitButton = screen.getByRole('button', { name: 'createTransactions' });
    submitButton.focus();
    await user.keyboard('{Enter}');

    await waitFor(() => expect(mocks.createBulkTransactions).toHaveBeenCalledTimes(1));
  });

  it('sends mixed row kinds in a single bulk payload', async () => {
    const user = userEvent.setup();
    const client = createTestQueryClient();
    mocks.createBulkTransactions.mockResolvedValueOnce([
      { id: 'tx-1' },
      { id: 'tx-2' },
      { id: 'tx-3' },
    ]);

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionKind' }),
      'standard',
    );
    await user.type(
      screen.getByLabelText(
        'h-10 sm:h-11 rounded-xl px-3 sm:px-4 text-base sm:text-lg h-9 text-sm',
      ),
      '2024-01-03',
    );
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionType' }),
      'expense',
    );
    await user.type(screen.getByRole('combobox', { name: 'description' }), 'Groceries');
    await user.type(screen.getByLabelText('number-input'), '10');
    await user.type(screen.getByLabelText('currency'), 'USD');

    await user.click(screen.getByRole('button', { name: 'addTransactionRow' }));

    const transactionKindSelects = screen.getAllByRole('combobox', {
      name: 'transactionKind',
    });
    await user.selectOptions(transactionKindSelects[1], 'transfer');

    const dateInputs = screen.getAllByLabelText(
      'h-10 sm:h-11 rounded-xl px-3 sm:px-4 text-base sm:text-lg h-9 text-sm',
    );
    await user.type(dateInputs[1], '2024-01-04');

    const descriptions = screen.getAllByRole('combobox', { name: 'description' });
    await user.type(descriptions[1], 'Move funds');

    const numberInputs = screen.getAllByLabelText('number-input');
    await user.type(numberInputs[1], '25');

    await user.type(screen.getAllByLabelText('currency')[1], 'EUR');

    await user.click(screen.getByRole('button', { name: 'createTransactions' }));

    await waitFor(() =>
      expect(mocks.createBulkTransactions).toHaveBeenCalledWith({
        transactions: [
          {
            kind: 'standard',
            date: expect.any(String),
            description: 'Groceries',
            amount: 10,
            currency: 'USD',
            categoryId: undefined,
            paymentMethodId: undefined,
            accountId: undefined,
            transactionType: 'expense',
          },
          {
            kind: 'transfer',
            date: expect.any(String),
            description: 'Move funds',
            amount: 25,
            currency: 'EUR',
            accountExpenseId: undefined,
            accountIncomeId: undefined,
            paymentMethodId: undefined,
          },
        ],
      }),
    );
  });

  it('creates bulk transactions with investment rows including all details', async () => {
    const user = userEvent.setup();
    const client = createTestQueryClient();
    mocks.createBulkTransactions.mockResolvedValueOnce([{ id: 'tx-inv-1' }]);

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionKind' }),
      'investment',
    );
    await user.type(
      screen.getByLabelText(
        'h-10 sm:h-11 rounded-xl px-3 sm:px-4 text-base sm:text-lg h-9 text-sm',
      ),
      '2024-03-15',
    );
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'investmentOperationKind' }),
      'buy',
    );
    await user.type(
      screen.getByRole('textbox', { name: 'investmentInstrument' }),
      'inst-apple-id',
    );
    await user.type(
      screen.getByRole('combobox', { name: 'description' }),
      'Buy 5 AAPL shares',
    );
    await user.type(screen.getByLabelText('number-input'), '750.50');
    await user.type(screen.getByLabelText('currency'), 'USD');
    await user.type(
      screen.getByRole('textbox', { name: 'note' }),
      'Portfolio allocation',
    );

    await user.click(screen.getByRole('button', { name: 'createTransactions' }));

    await waitFor(() =>
      expect(mocks.createBulkTransactions).toHaveBeenCalledWith({
        transactions: [
          {
            kind: 'investment',
            date: expect.any(String),
            description: 'Buy 5 AAPL shares',
            amount: 750.5,
            currency: 'USD',
            paymentMethodId: undefined,
            accountId: undefined,
            investment: {
              operationKind: 'buy',
              instrumentId: 'inst-apple-id',
              note: 'Portfolio allocation',
            },
          },
        ],
      }),
    );
  });

  it('supports quick-adding an instrument via modal in an investment row', async () => {
    const user = userEvent.setup();
    const client = createTestQueryClient();
    mocks.createBulkTransactions.mockResolvedValueOnce([{ id: 'tx-inv-2' }]);

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionKind' }),
      'investment',
    );

    expect(screen.queryByTestId('create-instrument-modal')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'quickAdd' }));

    expect(screen.getByTestId('create-instrument-modal')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'confirm-create-instrument' }));

    expect(screen.queryByTestId('create-instrument-modal')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'investmentInstrument' })).toHaveValue(
      'inst-999',
    );
  });

  it('sends mixed rows including investment transactions in a single payload', async () => {
    const user = userEvent.setup();
    const client = createTestQueryClient();
    mocks.createBulkTransactions.mockResolvedValueOnce([
      { id: 'tx-1' },
      { id: 'tx-2' },
      { id: 'tx-3' },
    ]);

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    // Row 1: standard
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionKind' }),
      'standard',
    );
    await user.type(
      screen.getByLabelText(
        'h-10 sm:h-11 rounded-xl px-3 sm:px-4 text-base sm:text-lg h-9 text-sm',
      ),
      '2024-01-03',
    );
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'transactionType' }),
      'income',
    );
    await user.type(screen.getByRole('combobox', { name: 'description' }), 'Salary');
    await user.type(screen.getByLabelText('number-input'), '5000');
    await user.type(screen.getByLabelText('currency'), 'USD');

    // Add Row 2: investment
    await user.click(screen.getByRole('button', { name: 'addTransactionRow' }));

    const kindSelects = screen.getAllByRole('combobox', { name: 'transactionKind' });
    await user.selectOptions(kindSelects[1], 'investment');

    const dateInputs = screen.getAllByLabelText(
      'h-10 sm:h-11 rounded-xl px-3 sm:px-4 text-base sm:text-lg h-9 text-sm',
    );
    await user.type(dateInputs[1], '2024-01-05');

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'investmentOperationKind' }),
      'sell',
    );
    await user.type(
      screen.getByRole('textbox', { name: 'investmentInstrument' }),
      'inst-msft',
    );
    const descriptions = screen.getAllByRole('combobox', { name: 'description' });
    await user.type(descriptions[1], 'MSFT Sale');

    const numberInputs = screen.getAllByLabelText('number-input');
    await user.type(numberInputs[1], '120');

    await user.type(screen.getAllByLabelText('currency')[1], 'USD');

    await user.click(screen.getByRole('button', { name: 'createTransactions' }));

    await waitFor(() =>
      expect(mocks.createBulkTransactions).toHaveBeenCalledWith({
        transactions: [
          {
            kind: 'standard',
            date: expect.any(String),
            description: 'Salary',
            amount: 5000,
            currency: 'USD',
            categoryId: undefined,
            paymentMethodId: undefined,
            accountId: undefined,
            transactionType: 'income',
          },
          {
            kind: 'investment',
            date: expect.any(String),
            description: 'MSFT Sale',
            amount: 120,
            currency: 'USD',
            paymentMethodId: undefined,
            accountId: undefined,
            investment: {
              operationKind: 'sell',
              instrumentId: 'inst-msft',
              note: '',
            },
          },
        ],
      }),
    );
  });

  it('defaults currency to baseCurrency for standard, transfer, and investment rows without marking untouched rows as dirty', async () => {
    useSettingsStore.setState({ baseCurrency: 'PLN' });
    const user = userEvent.setup();
    const client = createTestQueryClient();

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'cancel' }));
    expect(mocks.navigate).toHaveBeenCalledWith('/transactions/new', {
      state: { returnTo: '/transactions' },
    });

    const kindSelect = screen.getByRole('combobox', { name: 'transactionKind' });

    await user.selectOptions(kindSelect, 'standard');
    expect(screen.getByLabelText('currency')).toHaveValue('PLN');

    await user.selectOptions(kindSelect, 'transfer');
    expect(screen.getByLabelText('currency')).toHaveValue('PLN');

    await user.selectOptions(kindSelect, 'investment');
    expect(screen.getByLabelText('currency')).toHaveValue('PLN');

    await user.selectOptions(kindSelect, 'exchange');
    expect(screen.getByLabelText('expenseCurrency')).toHaveValue('');
    expect(screen.getByLabelText('incomeCurrency')).toHaveValue('');
  });

  it('applies subtle inflow/outflow highlighting based on row direction', async () => {
    const user = userEvent.setup();
    const client = createTestQueryClient();

    render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    const deleteButton = screen.getByRole('button', { name: 'delete-row-1' });
    const getRowContainer = () => deleteButton.closest('div.rounded-xl');

    expect(getRowContainer()).toHaveClass('border-fg/10', 'bg-bg/30');

    const kindSelect = screen.getByRole('combobox', { name: 'transactionKind' });

    await user.selectOptions(kindSelect, 'standard');
    expect(getRowContainer()).toHaveClass('border-fg/10', 'bg-bg/30');

    const typeSelect = screen.getByRole('combobox', { name: 'transactionType' });
    await user.selectOptions(typeSelect, 'income');
    expect(getRowContainer()).toHaveClass('border-bt-primary/20', 'bg-bt-primary/5');

    await user.selectOptions(typeSelect, 'expense');
    expect(getRowContainer()).toHaveClass('border-destructive/20', 'bg-destructive/5');

    await user.selectOptions(kindSelect, 'investment');
    const operationSelect = screen.getByRole('combobox', {
      name: 'investmentOperationKind',
    });
    expect(getRowContainer()).toHaveClass('border-destructive/20', 'bg-destructive/5');

    await user.selectOptions(operationSelect, 'sell');
    expect(getRowContainer()).toHaveClass('border-bt-primary/20', 'bg-bt-primary/5');

    await user.selectOptions(kindSelect, 'transfer');
    expect(getRowContainer()).toHaveClass('border-fg/10', 'bg-bg/30');
  });

  it('renders shared description datalist and updates category and transactionType on match', async () => {
    mocks.getTransactionDescriptions.mockResolvedValue([
      {
        description: 'Groceries',
        categoryId: 'cat-food',
        transactionType: 'expense',
      },
      {
        description: 'Salary',
        categoryId: 'cat-income',
        transactionType: 'income',
      },
    ]);

    const user = userEvent.setup();
    const client = createTestQueryClient();

    const { container } = render(
      <QueryClientProvider client={client}>
        <CreateBulkTransaction />
      </QueryClientProvider>,
    );

    await waitFor(() =>
      expect(container.querySelectorAll('#bulk-descriptions option')).toHaveLength(2),
    );

    const kindSelect = screen.getByRole('combobox', { name: 'transactionKind' });
    await user.selectOptions(kindSelect, 'standard');

    const descriptionInput = screen.getByRole('combobox', { name: 'description' });
    expect(descriptionInput).toHaveAttribute('list', 'bulk-descriptions');

    await user.type(descriptionInput, 'groceries');

    expect(screen.getByRole('combobox', { name: 'transactionType' })).toHaveValue(
      'expense',
    );
    expect(screen.getByLabelText('category')).toHaveValue('cat-food');

    // Overwrites transactionType/categoryId when switching to another matching description
    await user.clear(descriptionInput);
    await user.type(descriptionInput, 'Salary');

    expect(screen.getByRole('combobox', { name: 'transactionType' })).toHaveValue(
      'income',
    );
    expect(screen.getByLabelText('category')).toHaveValue('cat-income');
  });
});
