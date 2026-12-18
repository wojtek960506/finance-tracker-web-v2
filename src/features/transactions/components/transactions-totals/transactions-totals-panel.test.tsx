import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useSettingsStore } from '@store/settings-store';
import { getTransactionTotals, type TransactionTotalsResponse } from '@transactions/api';

import { TransactionsTotalsPanel } from './transactions-totals-panel';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('@shared/hooks', () => ({
  useLanguage: () => ({ language: 'en-US' }),
}));

vi.mock('@transactions/api', () => ({
  getTransactionTotals: vi.fn(),
}));

vi.mock('@ui', () => ({
  Card: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  LoadingState: ({ title }: { title: string }) => <div>{title}</div>,
}));

vi.mock('./overall-totals', () => ({
  OverallTotals: () => <div>overall-totals</div>,
}));

vi.mock('./currencies-totals', () => ({
  CurrenciesTotals: () => <div>currencies-totals</div>,
}));

const renderPanel = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <TransactionsTotalsPanel filters={{ currency: 'USD' }} />
    </QueryClientProvider>,
  );
};

const baseTotals: TransactionTotalsResponse = {
  overall: {
    totalItems: 3,
    expense: { totalItems: 2 },
    income: { totalItems: 1 },
  },
  byCurrency: {},
};

describe('TransactionsTotalsPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useSettingsStore.setState({ baseCurrency: 'PLN' });
  });

  it('passes baseCurrency to getTransactionTotals and refetches when it changes', async () => {
    const getTotalsMock = vi.mocked(getTransactionTotals);
    getTotalsMock.mockResolvedValue(baseTotals);

    renderPanel();

    await waitFor(() => {
      expect(getTotalsMock).toHaveBeenCalledWith({ currency: 'USD' }, 'PLN');
    });

    act(() => {
      useSettingsStore.getState().setBaseCurrency('EUR');
    });

    await waitFor(() => {
      expect(getTotalsMock).toHaveBeenCalledWith({ currency: 'USD' }, 'EUR');
    });
  });

  it('renders positive netto normalized total and estimation note', async () => {
    vi.mocked(getTransactionTotals).mockResolvedValueOnce({
      ...baseTotals,
      overall: {
        totalItems: 3,
        normalizedBaseCurrency: 'PLN',
        income: { totalItems: 1, normalizedTotalAmount: 430.17 },
        expense: { totalItems: 2, normalizedTotalAmount: 188.66 },
      },
    });

    renderPanel();

    const nettoElements = await screen.findAllByText('+241.51 PLN');
    expect(nettoElements).toHaveLength(2);
    nettoElements.forEach((el) => expect(el).toHaveClass('text-bt-primary'));

    const note = screen.getByText('normalizedTotalsEstimationNote');
    expect(note).toBeInTheDocument();
    expect(note).toHaveAttribute('title', 'normalizedTotalsEstimationTooltip');

    const infoButton = screen.getByRole('button', {
      name: 'normalizedTotalsEstimationNote',
    });
    expect(infoButton).toContainElement(nettoElements[0]);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    fireEvent.click(nettoElements[0]);
    expect(screen.getByRole('tooltip')).toHaveTextContent(
      'normalizedTotalsEstimationTooltip',
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('renders negative netto normalized total when only expense is defined', async () => {
    vi.mocked(getTransactionTotals).mockResolvedValueOnce({
      ...baseTotals,
      overall: {
        totalItems: 2,
        normalizedBaseCurrency: 'EUR',
        income: { totalItems: 0 },
        expense: { totalItems: 2, normalizedTotalAmount: 95.5 },
      },
    });

    renderPanel();

    const nettoElements = await screen.findAllByText('-95.50 EUR');
    expect(nettoElements).toHaveLength(2);
    nettoElements.forEach((el) => expect(el).toHaveClass('text-destructive'));
    expect(screen.getByText('normalizedTotalsEstimationNote')).toBeInTheDocument();
  });

  it('omits normalized summary when normalizedBaseCurrency or amounts are missing', async () => {
    vi.mocked(getTransactionTotals).mockResolvedValueOnce(baseTotals);

    renderPanel();

    await screen.findByText('overall-totals');
    expect(screen.queryByText('normalizedTotalsEstimationNote')).not.toBeInTheDocument();
  });
});
