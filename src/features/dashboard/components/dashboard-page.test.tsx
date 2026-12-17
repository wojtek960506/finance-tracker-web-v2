import '@shared/i18n';

import type { DashboardSummaryResponseDTO } from '@dashboard/api';
import * as dashboardApi from '@dashboard/api';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import { DashboardPage } from './dashboard-page';

const mockSummary: DashboardSummaryResponseDTO = {
  baseCurrency: 'PLN',
  netWorth: {
    total: 142500.75,
    liquidCash: 88300,
    investments: 54200.75,
    survivalMonths: 28.5,
  },
  transactions: {
    totalItems: 142,
    totalExpenseAmount: 15840.5,
    totalIncomeAmount: 28400,
    netAmount: 12559.5,
  },
  investments: {
    totalCurrentValue: 54200.75,
    totalNetInvested: 48000,
    totalPnL: 6200.75,
    roiPercentage: 12.92,
    instrumentsCount: 8,
    netAmount: 6200.75,
  },
  vehicles: {
    totalVehicles: 2,
    totalSpentPln: 8450.2,
    totalFuelSpentPln: 4820,
    totalMaintenanceSpentPln: 2980.2,
    totalEquipmentSpentPln: 650,
    netAmount: -8450.2,
  },
  sports: {
    totalCostPln: 1820,
    totalEntries: 46,
    categoriesCount: 3,
    netAmount: -1820,
  },
  recentTransactions: [
    {
      id: 'txn-1',
      ownerId: 'user-1',
      kind: 'standard',
      transactionType: 'expense',
      amount: 145.5,
      currency: 'PLN',
      date: '2026-10-23T12:30:00.000Z',
      description: 'Weekly grocery shopping',
      sourceIndex: 120,
      category: {
        id: 'cat-food',
        name: 'Groceries',
        type: 'user',
      },
      account: {
        id: 'acc-main',
        name: 'Main Checking Account',
        type: 'user',
      },
      paymentMethod: {
        id: 'pm-card',
        name: 'Debit Card',
        type: 'user',
      },
      createdAt: '2026-10-23T12:35:00.000Z',
      updatedAt: '2026-10-23T12:35:00.000Z',
    },
  ],
};

describe('DashboardPage', () => {
  it('renders loading card when query is loading', () => {
    vi.spyOn(dashboardApi, 'useDashboardSummary').mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof dashboardApi.useDashboardSummary>);

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(screen.getByTestId('dashboard-loading-state')).toBeInTheDocument();
  });

  it('renders error card and retries when error occurs', async () => {
    const user = userEvent.setup();
    const refetch = vi.fn();

    vi.spyOn(dashboardApi, 'useDashboardSummary').mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Network error'),
      refetch,
    } as unknown as ReturnType<typeof dashboardApi.useDashboardSummary>);

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(screen.getByTestId('dashboard-error-state')).toBeInTheDocument();
    expect(screen.getByText('Network error')).toBeInTheDocument();

    const retryButton = screen.getByRole('button', { name: /try again|spróbuj/i });
    await user.click(retryButton);
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('renders summary cards and recent transactions when data is loaded', () => {
    vi.spyOn(dashboardApi, 'useDashboardSummary').mockReturnValue({
      data: mockSummary,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof dashboardApi.useDashboardSummary>);

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(screen.getByTestId('dashboard-page')).toBeInTheDocument();
    expect(screen.getByTestId('dashboard-summary-cards')).toBeInTheDocument();
    expect(screen.getByTestId('recent-transactions-section')).toBeInTheDocument();
    expect(screen.getByText('Weekly grocery shopping')).toBeInTheDocument();
  });
});
