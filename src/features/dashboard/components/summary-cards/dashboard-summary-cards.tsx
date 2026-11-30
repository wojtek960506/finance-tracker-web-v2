import type { DashboardSummaryResponseDTO } from '@dashboard/api';
import { DOMAIN_CARD_CONFIG } from '@dashboard/consts';
import {
  formatCurrency,
  formatPercentage,
  formatSignedCurrency,
  getNetVariant,
} from '@dashboard/utils';
import { useTranslation } from 'react-i18next';

import { Badge } from '@ui';

import { DomainSummaryCard } from './domain-summary-card';

export type DashboardSummaryCardsProps = {
  summary: DashboardSummaryResponseDTO;
};

export const DashboardSummaryCards = ({ summary }: DashboardSummaryCardsProps) => {
  const { t, i18n } = useTranslation('dashboard');
  const lang = i18n.language;
  const { baseCurrency, transactions, investments, vehicles, sports } = summary;

  const isProfitPositive = investments.totalPnL >= 0;

  return (
    <div
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4"
      data-testid="dashboard-summary-cards"
    >
      <DomainSummaryCard
        title={t('cards.transactions.title')}
        primaryValue={formatCurrency(transactions.totalExpenseAmount, baseCurrency, lang)}
        primaryLabel={t('cards.transactions.spending')}
        secondaryValue={formatCurrency(
          transactions.totalIncomeAmount,
          baseCurrency,
          lang,
        )}
        secondaryLabel={`/ ${t('cards.transactions.income')}`}
        badge={
          <Badge variant="outline" className="text-xs">
            {t('cards.transactions.count', {
              count: transactions.totalItems,
            })}
          </Badge>
        }
        netValue={formatSignedCurrency(transactions.netAmount, baseCurrency, lang)}
        netLabel={t('cards.net')}
        netVariant={getNetVariant(transactions.netAmount)}
        Icon={DOMAIN_CARD_CONFIG.transactions.icon}
        iconColorClass={DOMAIN_CARD_CONFIG.transactions.colorClass}
        iconBgClass={DOMAIN_CARD_CONFIG.transactions.bgClass}
        borderHoverClass={DOMAIN_CARD_CONFIG.transactions.borderHoverClass}
        to={DOMAIN_CARD_CONFIG.transactions.route}
        actionLabel={t('cards.transactions.action')}
        testId="dashboard-card-transactions"
      />

      <DomainSummaryCard
        title={t('cards.investments.title')}
        primaryValue={formatCurrency(investments.totalCurrentValue, baseCurrency, lang)}
        primaryLabel={t('cards.investments.valuation')}
        badge={
          <Badge
            variant={isProfitPositive ? 'default' : 'destructive'}
            className="text-xs"
          >
            {formatPercentage(investments.roiPercentage, lang)}
          </Badge>
        }
        secondaryLabel={t('cards.investments.count', {
          count: investments.instrumentsCount,
        })}
        netValue={formatSignedCurrency(investments.netAmount, baseCurrency, lang)}
        netLabel={t('cards.net')}
        netVariant={getNetVariant(investments.netAmount)}
        Icon={DOMAIN_CARD_CONFIG.investments.icon}
        iconColorClass={DOMAIN_CARD_CONFIG.investments.colorClass}
        iconBgClass={DOMAIN_CARD_CONFIG.investments.bgClass}
        borderHoverClass={DOMAIN_CARD_CONFIG.investments.borderHoverClass}
        to={DOMAIN_CARD_CONFIG.investments.route}
        actionLabel={t('cards.investments.action')}
        testId="dashboard-card-investments"
      />

      <DomainSummaryCard
        title={t('cards.vehicles.title')}
        primaryValue={formatCurrency(vehicles.totalSpentPln, 'PLN', lang)}
        primaryLabel={t('cards.vehicles.spending')}
        secondaryLabel={t('cards.vehicles.count', {
          count: vehicles.totalVehicles,
        })}
        netValue={formatSignedCurrency(vehicles.netAmount, 'PLN', lang)}
        netLabel={t('cards.net')}
        netVariant={getNetVariant(vehicles.netAmount)}
        Icon={DOMAIN_CARD_CONFIG.vehicles.icon}
        iconColorClass={DOMAIN_CARD_CONFIG.vehicles.colorClass}
        iconBgClass={DOMAIN_CARD_CONFIG.vehicles.bgClass}
        borderHoverClass={DOMAIN_CARD_CONFIG.vehicles.borderHoverClass}
        to={DOMAIN_CARD_CONFIG.vehicles.route}
        actionLabel={t('cards.vehicles.action')}
        testId="dashboard-card-vehicles"
      />

      <DomainSummaryCard
        title={t('cards.sports.title')}
        primaryValue={formatCurrency(sports.totalCostPln, 'PLN', lang)}
        primaryLabel={t('cards.sports.spending')}
        secondaryLabel={t('cards.sports.count', {
          count: sports.totalEntries,
        })}
        netValue={formatSignedCurrency(sports.netAmount, 'PLN', lang)}
        netLabel={t('cards.net')}
        netVariant={getNetVariant(sports.netAmount)}
        Icon={DOMAIN_CARD_CONFIG.sports.icon}
        iconColorClass={DOMAIN_CARD_CONFIG.sports.colorClass}
        iconBgClass={DOMAIN_CARD_CONFIG.sports.bgClass}
        borderHoverClass={DOMAIN_CARD_CONFIG.sports.borderHoverClass}
        to={DOMAIN_CARD_CONFIG.sports.route}
        actionLabel={t('cards.sports.action')}
        testId="dashboard-card-sports"
      />
    </div>
  );
};
