import '@shared/i18n';

import type { DashboardSummaryResponseDTO } from '@dashboard/api';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { DashboardSummaryCards } from './dashboard-summary-cards';

const mockSummary: DashboardSummaryResponseDTO = {
  baseCurrency: 'PLN',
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
  it('renders all four domain cards with links', () => {
    render(
      <MemoryRouter>
        <DashboardSummaryCards summary={mockSummary} />
      </MemoryRouter>,
    );

    const transactionsCard = screen.getByTestId('dashboard-card-transactions');
    expect(transactionsCard).toBeInTheDocument();
    expect(transactionsCard).toHaveAttribute('href', '/transactions');
    expect(screen.getByTestId('dashboard-card-transactions-net-value')).toHaveTextContent(
      /12.*559/,
    );

    const investmentsCard = screen.getByTestId('dashboard-card-investments');
    expect(investmentsCard).toBeInTheDocument();
    expect(investmentsCard).toHaveAttribute('href', '/investments/portfolio');
    expect(screen.getByTestId('dashboard-card-investments-net-value')).toHaveTextContent(
      /6.*200/,
    );

    const vehiclesCard = screen.getByTestId('dashboard-card-vehicles');
    expect(vehiclesCard).toBeInTheDocument();
    expect(vehiclesCard).toHaveAttribute('href', '/vehicles');
    expect(screen.getByTestId('dashboard-card-vehicles-net-value')).toHaveTextContent(
      /-8.*450/,
    );

    const sportsCard = screen.getByTestId('dashboard-card-sports');
    expect(sportsCard).toBeInTheDocument();
    expect(sportsCard).toHaveAttribute('href', '/sports');
    expect(screen.getByTestId('dashboard-card-sports-net-value')).toHaveTextContent(
      /-1.*820/,
    );
  });
});
