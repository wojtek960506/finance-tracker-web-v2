import type { DashboardSummaryResponseDTO } from '@dashboard/api';
import { DOMAIN_CARD_CONFIG } from '@dashboard/consts';
import {
  formatCurrency,
  formatPercentage,
  formatSignedCurrency,
  getNetVariant,
} from '@dashboard/utils';
import { formatHorizonYearsAndMonths, formatTruncatedDecimal } from '@net-worth/utils';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';

import { Badge } from '@ui';

import { DomainSummaryCard } from './domain-summary-card';

export type DashboardSummaryCardsProps = {
  summary: DashboardSummaryResponseDTO;
};

export const DashboardSummaryCards = ({ summary }: DashboardSummaryCardsProps) => {
  const { t, i18n } = useTranslation('dashboard');
  const lang = i18n.language;
  const { baseCurrency, netWorth, transactions, investments, vehicles, sports } = summary;

  const isProfitPositive = investments.totalPnL >= 0;
  const survivalMonths = netWorth.survivalMonths;
  const survivalPrimaryValue =
    survivalMonths !== null
      ? `${formatTruncatedDecimal(survivalMonths, lang)} ${t(
          'cards.survival.monthsUnit',
          {
            count: survivalMonths,
          },
        )}`
      : '—';
  const survivalSecondaryValue =
    survivalMonths !== null
      ? formatHorizonYearsAndMonths(survivalMonths, (key, opts) =>
          t(`cards.survival.${key}`, opts),
        )
      : undefined;

  return (
    <div
      className={clsx('grid grid-cols-1 gap-3 sm:gap-4', 'md:grid-cols-2 xl:grid-cols-3')}
      data-testid="dashboard-summary-cards"
    >
      <DomainSummaryCard
        title={t('cards.netWorth.title')}
        primaryValue={formatCurrency(netWorth.total, baseCurrency, lang)}
        primaryLabel={t('cards.netWorth.total')}
        primaryVariant={getNetVariant(netWorth.total)}
        primarySize="lg"
        Icon={DOMAIN_CARD_CONFIG.netWorth.icon}
        iconColorClass={DOMAIN_CARD_CONFIG.netWorth.colorClass}
        iconBgClass={DOMAIN_CARD_CONFIG.netWorth.bgClass}
        borderHoverClass={DOMAIN_CARD_CONFIG.netWorth.borderHoverClass}
        to={DOMAIN_CARD_CONFIG.netWorth.route}
        actionLabel={t('cards.netWorth.action')}
        testId="dashboard-card-net-worth"
      />

      <DomainSummaryCard
        title={t('cards.survival.title')}
        primaryValue={survivalPrimaryValue}
        primaryLabel={t('cards.survival.basis')}
        secondaryValue={survivalSecondaryValue}
        secondaryLabel={survivalMonths === null ? t('cards.survival.noData') : undefined}
        Icon={DOMAIN_CARD_CONFIG.survival.icon}
        iconColorClass={DOMAIN_CARD_CONFIG.survival.colorClass}
        iconBgClass={DOMAIN_CARD_CONFIG.survival.bgClass}
        borderHoverClass={DOMAIN_CARD_CONFIG.survival.borderHoverClass}
        to={DOMAIN_CARD_CONFIG.survival.route}
        actionLabel={t('cards.survival.action')}
        testId="dashboard-card-survival"
      />

      <DomainSummaryCard
        title={t('cards.transactions.title')}
        primaryValue={formatSignedCurrency(transactions.netAmount, baseCurrency, lang)}
        primaryLabel={t('cards.transactions.netLabel')}
        primaryVariant={getNetVariant(transactions.netAmount)}
        badge={
          <Badge variant="outline" className="text-xs">
            {t('cards.transactions.count', {
              count: transactions.totalItems,
            })}
          </Badge>
        }
        metricRows={[
          {
            label: t('cards.transactions.spending'),
            value: formatCurrency(transactions.totalExpenseAmount, baseCurrency, lang),
            variant: 'negative',
            testId: 'dashboard-card-transactions-spending',
          },
          {
            label: t('cards.transactions.income'),
            value: formatCurrency(transactions.totalIncomeAmount, baseCurrency, lang),
            variant: 'positive',
            testId: 'dashboard-card-transactions-income',
          },
        ]}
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
        primaryValue={formatSignedCurrency(vehicles.netAmount, 'PLN', lang)}
        primaryLabel={t('cards.vehicles.spending')}
        primaryVariant={getNetVariant(vehicles.netAmount)}
        secondaryLabel={t('cards.vehicles.count', {
          count: vehicles.totalVehicles,
        })}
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
        primaryValue={formatSignedCurrency(sports.netAmount, 'PLN', lang)}
        primaryLabel={t('cards.sports.spending')}
        primaryVariant={getNetVariant(sports.netAmount)}
        secondaryLabel={t('cards.sports.count', {
          count: sports.totalEntries,
        })}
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
