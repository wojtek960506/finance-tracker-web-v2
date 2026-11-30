import '@shared/i18n';

import type { DashboardTransactionResponse } from '@dashboard/api';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { RecentTransactionsSection } from './recent-transactions-section';

const mockTransaction: DashboardTransactionResponse = {
  id: 'txn-1',
  ownerId: 'user-1',
  kind: 'standard',
  transactionType: 'expense',
  amount: 85.5,
  currency: 'PLN',
  date: '2026-10-23T10:00:00.000Z',
  description: 'Lunch at cafe',
  sourceIndex: 1,
  category: {
    id: 'cat-1',
    name: 'Food',
    type: 'user',
  },
  account: {
    id: 'acc-1',
    name: 'Main Account',
    type: 'user',
  },
  paymentMethod: {
    id: 'pm-1',
    name: 'Card',
    type: 'user',
  },
  createdAt: '2026-10-23T10:00:00.000Z',
  updatedAt: '2026-10-23T10:00:00.000Z',
};

describe('RecentTransactionsSection', () => {
  it('renders empty state when there are no transactions', () => {
    render(
      <MemoryRouter>
        <RecentTransactionsSection transactions={[]} />
      </MemoryRouter>,
    );

    expect(screen.getByTestId('recent-transactions-empty-state')).toBeInTheDocument();
    expect(screen.queryByTestId('show-more-transactions-link')).not.toBeInTheDocument();
  });

  it('renders transactions list and show more link when transactions exist', () => {
    render(
      <MemoryRouter>
        <RecentTransactionsSection transactions={[mockTransaction]} />
      </MemoryRouter>,
    );

    expect(screen.getByTestId('show-more-transactions-link')).toBeInTheDocument();
    expect(screen.getByTestId('recent-transaction-row-txn-1')).toBeInTheDocument();
    expect(screen.getByText('Lunch at cafe')).toBeInTheDocument();
  });
});
