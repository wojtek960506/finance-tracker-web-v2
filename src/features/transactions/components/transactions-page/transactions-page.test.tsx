import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useUIStore } from '@store/ui-store';
import { makeTransaction } from '@test-utils/factories/transaction';
import type { TransactionsResponse } from '@transactions/api';

import { TransactionsPage } from './transactions-page';

const mocks = vi.hoisted(() => ({
  getTransactions: vi.fn(),
  navigate: vi.fn(),
  mediaQueries: {
    '(min-width: 640px)': true,
    '(min-width: 1024px)': false,
    '(min-width: 1400px)': false,
  } as Record<string, boolean>,
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('@shared/hooks', () => ({
  useMediaQuery: (query: string) => Boolean(mocks.mediaQueries[query]),
}));

vi.mock('@transactions/api', () => ({
  getTransactions: (...args: unknown[]) => mocks.getTransactions(...args),
}));

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return { ...actual, useNavigate: () => mocks.navigate };
});

vi.mock('@shared/ui', () => ({
  Button: ({
    children,
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) => (
    <button type="button" {...props}>
      {children}
    </button>
  ),
  Card: ({
    children,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & { children: ReactNode }) => (
    <div {...props}>{children}</div>
  ),
  Drawer: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  LoadingCard: ({ title, description }: { title: string; description?: string }) => (
    <div>
      <p>{title}</p>
      {description ? <p>{description}</p> : null}
    </div>
  ),
}));

vi.mock('@transactions/components/transactions-list/transaction-preview', () => ({
  TransactionPreview: ({ transaction }: { transaction: { description: string } }) => (
    <li>{transaction.description}</li>
  ),
}));

vi.mock('@transactions/components/transactions-filters', () => ({
  TransactionsFiltersPanel: () => <div>filters-panel</div>,
}));

vi.mock('@transactions/components/export-transactions', () => ({
  ExportTransactionsButton: () => <button type="button">exportTransactions</button>,
}));

vi.mock('@transactions/components/transactions-totals', () => ({
  TransactionsTotalsPanel: () => <div>totals-panel</div>,
}));

const emptyResponse: TransactionsResponse = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  items: [],
};

describe('TransactionsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    useUIStore.setState({
      isNavOpen: false,
      isTransactionsTotalsOpen: false,
      isTransactionsFiltersOpen: false,
      expandedTransactionTotalCurrencies: null,
    });
    mocks.mediaQueries['(min-width: 640px)'] = true;
    mocks.mediaQueries['(min-width: 1024px)'] = false;
    mocks.mediaQueries['(min-width: 1400px)'] = false;
  });

  it('renders loading state', () => {
    mocks.getTransactions.mockReturnValueOnce(new Promise(() => {}));
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <TransactionsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByText('loadingTransactions')).toBeInTheDocument();
    expect(screen.getByText('loadingTransactionsDescription')).toBeInTheDocument();
  });

  it('renders error state', async () => {
    mocks.getTransactions.mockRejectedValueOnce(new Error('Boom'));
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <TransactionsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Boom')).toBeInTheDocument();
  });

  it('renders empty state when no items are returned', async () => {
    mocks.getTransactions.mockResolvedValueOnce(emptyResponse);
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <TransactionsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('emptyTransactionsTitle')).toBeInTheDocument();
    expect(screen.getByText('emptyTransactionsDescription')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'createFirstTransaction' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'showTotals' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'showFilters' })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'exportTransactions' }),
    ).not.toBeInTheDocument();
  });

  it('renders a list of transactions', async () => {
    const response: TransactionsResponse = {
      ...emptyResponse,
      total: 2,
      totalPages: 1,
      items: [
        makeTransaction({
          id: 'tx-1',
          date: '2024-01-03',
          description: 'Groceries',
          amount: 10,
        }),
        makeTransaction({
          id: 'tx-2',
          ownerId: 'owner-2',
          createdAt: '2024-02-01',
          updatedAt: '2024-02-02',
          sourceIndex: 2,
          date: '2024-02-03',
          description: 'Salary',
          amount: 200,
          transactionType: 'income',
          category: { id: 'cat-2', type: 'user', name: 'Job' },
          paymentMethod: { id: 'pm-2', type: 'user', name: 'Bank' },
          account: { id: 'acc-2', type: 'user', name: 'Savings' },
        }),
      ],
    };

    mocks.getTransactions.mockResolvedValueOnce(response);
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <TransactionsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Groceries')).toBeInTheDocument();
    expect(screen.getByText('Salary')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'newTransaction' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'exportTransactions' }),
    ).toBeInTheDocument();
  });

  it('navigates to the create transaction page', async () => {
    const user = userEvent.setup();
    const response: TransactionsResponse = {
      ...emptyResponse,
      total: 1,
      totalPages: 1,
      items: [makeTransaction({ description: 'Groceries' })],
    };
    mocks.getTransactions.mockResolvedValueOnce(response);
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <TransactionsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await user.click(await screen.findByRole('button', { name: 'newTransaction' }));

    expect(mocks.navigate).toHaveBeenCalledWith('/transactions/new', {
      state: { returnTo: '/transactions' },
    });
  });

  it('switches to a different transactions page', async () => {
    const user = userEvent.setup();
    mocks.getTransactions.mockImplementation(
      ({ page }: { page?: number; filters?: Record<string, unknown> }) =>
        Promise.resolve(
          page === 2
            ? {
                ...emptyResponse,
                page: 2,
                total: 40,
                totalPages: 2,
                items: [
                  makeTransaction({ id: 'tx-2', description: 'Page 2 transaction' }),
                ],
              }
            : {
                ...emptyResponse,
                page: 1,
                total: 40,
                totalPages: 2,
                items: [
                  makeTransaction({ id: 'tx-1', description: 'Page 1 transaction' }),
                ],
              },
        ),
    );
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <TransactionsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Page 1 transaction')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '2' }));

    expect(await screen.findByText('Page 2 transaction')).toBeInTheDocument();
    expect(mocks.getTransactions).toHaveBeenCalledWith({ page: 1, filters: {} });
    expect(mocks.getTransactions).toHaveBeenCalledWith({ page: 2, filters: {} });
  });

  it('renders compact pagination with ellipses around current page', async () => {
    mocks.getTransactions.mockResolvedValueOnce({
      ...emptyResponse,
      page: 27,
      total: 1230,
      totalPages: 123,
      items: [makeTransaction({ id: 'tx-27', description: 'Paged transaction' })],
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <TransactionsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Paged transaction')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '25' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '26' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '27' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('button', { name: '28' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '29' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '123' })).toBeInTheDocument();
    expect(screen.getAllByText('...')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'previousPage' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'nextPage' })).toBeInTheDocument();
  });

  it('always shows totals or filters on lg screens and switches only on inactive button click', async () => {
    const user = userEvent.setup();
    mocks.mediaQueries['(min-width: 1024px)'] = true;
    mocks.getTransactions.mockResolvedValueOnce({
      ...emptyResponse,
      total: 1,
      totalPages: 1,
      items: [makeTransaction({ id: 'tx-1', description: 'Groceries' })],
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <TransactionsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Groceries')).toBeInTheDocument();
    expect(screen.getByText('totals-panel')).toBeInTheDocument();
    expect(screen.queryByText('filters-panel')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /hideTotals/i }));
    expect(screen.getByText('totals-panel')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /showFilters/i }));
    expect(screen.getByText('filters-panel')).toBeInTheDocument();
    expect(screen.queryByText('totals-panel')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /hideFilters/i }));
    expect(screen.getByText('filters-panel')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /showTotals/i }));
    expect(screen.getByText('totals-panel')).toBeInTheDocument();
    expect(screen.queryByText('filters-panel')).not.toBeInTheDocument();
  });

  it('always shows totals and filters on xl screens and hides panel toggle buttons', async () => {
    mocks.mediaQueries['(min-width: 1024px)'] = true;
    mocks.mediaQueries['(min-width: 1400px)'] = true;
    mocks.getTransactions.mockResolvedValueOnce({
      ...emptyResponse,
      total: 1,
      totalPages: 1,
      items: [makeTransaction({ id: 'tx-1', description: 'Groceries' })],
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <TransactionsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Groceries')).toBeInTheDocument();
    expect(screen.getByText('totals-panel')).toBeInTheDocument();
    expect(screen.getByText('filters-panel')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Totals/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Filters/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'newTransaction' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'exportTransactions' }),
    ).toBeInTheDocument();
  });

  it('keeps drawer toggle behavior on small screens', async () => {
    const user = userEvent.setup();
    mocks.getTransactions.mockResolvedValueOnce({
      ...emptyResponse,
      total: 1,
      totalPages: 1,
      items: [makeTransaction({ id: 'tx-1', description: 'Groceries' })],
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <TransactionsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Groceries')).toBeInTheDocument();
    expect(screen.queryByText('totals-panel')).not.toBeInTheDocument();
    expect(screen.queryByText('filters-panel')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /showFilters/i }));
    expect(screen.getByText('filters-panel')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /hideFilters/i }));
    expect(screen.queryByText('filters-panel')).not.toBeInTheDocument();
  });
});
