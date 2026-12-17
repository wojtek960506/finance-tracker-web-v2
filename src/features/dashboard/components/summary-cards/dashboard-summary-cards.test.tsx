import '@shared/i18n';

import type { DashboardSummaryResponseDTO } from '@dashboard/api';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { DashboardSummaryCards } from './dashboard-summary-cards';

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
  recentTransactions: [],
};

describe('DashboardSummaryCards', () => {
  it('renders all six domain cards with links', () => {
    render(
      <MemoryRouter>
        <DashboardSummaryCards summary={mockSummary} />
      </MemoryRouter>,
    );

    const netWorthCard = screen.getByTestId('dashboard-card-net-worth');
    expect(netWorthCard).toBeInTheDocument();
    expect(netWorthCard).toHaveAttribute('href', '/net-worth');
    const netWorthPrimary = screen.getByTestId('dashboard-card-net-worth-primary-value');
    expect(netWorthPrimary).toHaveTextContent(/142.*500/);
    expect(netWorthPrimary).toHaveClass('text-emerald-500');
    expect(netWorthCard).not.toHaveTextContent(/88.*300/);
    expect(screen.queryByTestId('dashboard-card-net-worth-net')).not.toBeInTheDocument();

    const survivalCard = screen.getByTestId('dashboard-card-survival');
    expect(survivalCard).toBeInTheDocument();
    expect(survivalCard).toHaveAttribute('href', '/financial-independence');
    expect(survivalCard).toHaveTextContent(/28[.,]50/);

    const transactionsCard = screen.getByTestId('dashboard-card-transactions');
    expect(transactionsCard).toBeInTheDocument();
    expect(transactionsCard).toHaveAttribute('href', '/transactions');
    const transactionsPrimary = screen.getByTestId(
      'dashboard-card-transactions-primary-value',
    );
    expect(transactionsPrimary).toHaveTextContent(/12.*559/);
    expect(transactionsPrimary).toHaveClass('text-emerald-500');
    expect(
      screen.getByTestId('dashboard-card-transactions-spending-value'),
    ).toHaveTextContent(/15.*840/);
    expect(
      screen.getByTestId('dashboard-card-transactions-income-value'),
    ).toHaveTextContent(/28.*400/);

    const investmentsCard = screen.getByTestId('dashboard-card-investments');
    expect(investmentsCard).toBeInTheDocument();
    expect(investmentsCard).toHaveAttribute('href', '/investments/portfolio');
    expect(screen.getByTestId('dashboard-card-investments-net-value')).toHaveTextContent(
      /6.*200/,
    );

    const vehiclesCard = screen.getByTestId('dashboard-card-vehicles');
    expect(vehiclesCard).toBeInTheDocument();
    expect(vehiclesCard).toHaveAttribute('href', '/vehicles');
    const vehiclesPrimary = screen.getByTestId('dashboard-card-vehicles-primary-value');
    expect(vehiclesPrimary).toHaveTextContent(/-8.*450/);
    expect(vehiclesPrimary).toHaveClass('text-destructive');
    expect(screen.queryByTestId('dashboard-card-vehicles-net')).not.toBeInTheDocument();

    const sportsCard = screen.getByTestId('dashboard-card-sports');
    expect(sportsCard).toBeInTheDocument();
    expect(sportsCard).toHaveAttribute('href', '/sports');
    const sportsPrimary = screen.getByTestId('dashboard-card-sports-primary-value');
    expect(sportsPrimary).toHaveTextContent(/-1.*820/);
    expect(sportsPrimary).toHaveClass('text-destructive');
    expect(screen.queryByTestId('dashboard-card-sports-net')).not.toBeInTheDocument();
  });

  it('renders 0 survival months when net worth is zero or negative', () => {
    render(
      <MemoryRouter>
        <DashboardSummaryCards
          summary={{
            ...mockSummary,
            netWorth: {
              total: 0,
              liquidCash: 0,
              investments: 0,
              survivalMonths: 0,
            },
          }}
        />
      </MemoryRouter>,
    );

    const survivalCard = screen.getByTestId('dashboard-card-survival');
    expect(survivalCard).toHaveTextContent(/0[.,]00/);
    expect(survivalCard).not.toHaveTextContent('—');
  });

  it('renders fallback dash when survivalMonths is null', () => {
    render(
      <MemoryRouter>
        <DashboardSummaryCards
          summary={{
            ...mockSummary,
            netWorth: {
              ...mockSummary.netWorth,
              survivalMonths: null,
            },
          }}
        />
      </MemoryRouter>,
    );

    const survivalCard = screen.getByTestId('dashboard-card-survival');
    expect(survivalCard).toHaveTextContent('—');
  });

  it('renders negative net worth in destructive color', () => {
    render(
      <MemoryRouter>
        <DashboardSummaryCards
          summary={{
            ...mockSummary,
            netWorth: {
              total: -5000,
              liquidCash: 0,
              investments: 0,
              survivalMonths: 0,
            },
          }}
        />
      </MemoryRouter>,
    );

    const netWorthPrimary = screen.getByTestId('dashboard-card-net-worth-primary-value');
    expect(netWorthPrimary).toHaveTextContent(/-5.*000/);
    expect(netWorthPrimary).toHaveClass('text-destructive');
  });
});
