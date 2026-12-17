import clsx from 'clsx';
import { ArrowRight, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { Card } from '@ui';

export type DomainSummaryMetricRow = {
  label: string;
  value: string;
  variant?: 'positive' | 'negative' | 'neutral';
  testId?: string;
};

export type DomainSummaryCardProps = {
  title: string;
  primaryValue: string;
  primaryLabel?: string;
  primaryVariant?: 'default' | 'positive' | 'negative' | 'neutral';
  primarySize?: 'default' | 'lg';
  secondaryValue?: string;
  secondaryLabel?: string;
  metricRows?: DomainSummaryMetricRow[];
  netValue?: string;
  netLabel?: string;
  netVariant?: 'positive' | 'negative' | 'neutral';
  badge?: ReactNode;
  Icon: LucideIcon;
  iconColorClass: string;
  iconBgClass: string;
  borderHoverClass?: string;
  to: string;
  actionLabel: string;
  testId?: string;
};

export const DomainSummaryCard = ({
  title,
  primaryValue,
  primaryLabel,
  primaryVariant = 'default',
  primarySize = 'default',
  secondaryValue,
  secondaryLabel,
  metricRows,
  netValue,
  netLabel,
  netVariant = 'neutral',
  badge,
  Icon,
  iconColorClass,
  iconBgClass,
  borderHoverClass,
  to,
  actionLabel,
  testId,
}: DomainSummaryCardProps) => {
  const rows: DomainSummaryMetricRow[] = [
    ...(metricRows ?? []),
    ...(netValue
      ? [
          {
            label: netLabel || 'Net',
            value: netValue,
            variant: netVariant,
            testId: testId ? `${testId}-net` : 'domain-card-net',
          },
        ]
      : []),
  ];

  return (
    <Link
      to={to}
      data-testid={testId}
      className={clsx(
        'group block rounded-2xl sm:rounded-3xl',
        'focus-visible:outline-2 focus-visible:outline-offset-2',
        'focus-visible:outline-fg transition-transform duration-150',
        'hover:-translate-y-0.5 active:translate-y-0',
      )}
    >
      <Card
        className={clsx(
          'relative flex h-full flex-col justify-between overflow-hidden',
          'p-3.5 sm:p-5 transition-colors duration-150',
          borderHoverClass,
        )}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-text-muted sm:text-base">
              {title}
            </span>
            <div
              className={clsx(
                'flex size-8 items-center justify-center rounded-xl sm:size-10',
                iconBgClass,
              )}
            >
              <Icon className={clsx('size-4 sm:size-5', iconColorClass)} />
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-0.5">
            {primaryLabel && (
              <span className="text-xs text-text-muted">{primaryLabel}</span>
            )}
            <span
              className={clsx(
                'font-bold tracking-tight',
                primarySize === 'lg' ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl',
                primaryVariant === 'default' && 'text-fg',
                primaryVariant === 'positive' && 'text-emerald-500 dark:text-emerald-400',
                primaryVariant === 'negative' && 'text-destructive',
                primaryVariant === 'neutral' && 'text-text-muted',
              )}
              data-testid={testId ? `${testId}-primary-value` : undefined}
            >
              {primaryValue}
            </span>
          </div>

          {(secondaryValue || secondaryLabel || badge) && (
            <div className="mt-2 flex items-center gap-2">
              {badge}
              {secondaryValue && (
                <span className="text-xs font-medium text-fg sm:text-sm">
                  {secondaryValue}
                </span>
              )}
              {secondaryLabel && (
                <span className="text-xs text-text-muted">{secondaryLabel}</span>
              )}
            </div>
          )}

          {rows.length > 0 && (
            <div className="mt-3 flex flex-col gap-1.5">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className={clsx(
                    'flex items-center justify-between rounded-xl px-2.5 py-1.5',
                    'border border-card-border/40 bg-bg/50 text-xs sm:text-sm',
                  )}
                  data-testid={row.testId}
                >
                  <span className="text-text-muted">{row.label}</span>
                  <span
                    className={clsx(
                      'font-semibold tabular-nums',
                      row.variant === 'positive' &&
                        'text-emerald-500 dark:text-emerald-400',
                      row.variant === 'negative' && 'text-destructive',
                      (!row.variant || row.variant === 'neutral') && 'text-text-muted',
                    )}
                    data-testid={row.testId ? `${row.testId}-value` : undefined}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          className={clsx(
            'mt-4 flex items-center justify-between border-t border-card-border/50 pt-2.5',
            'text-xs font-medium text-text-muted group-hover:text-active-nav sm:text-sm',
          )}
        >
          <span>{actionLabel}</span>
          <ArrowRight
            className={clsx(
              'size-3.5 transition-transform duration-150 sm:size-4',
              'group-hover:translate-x-1',
            )}
          />
        </div>
      </Card>
    </Link>
  );
};
