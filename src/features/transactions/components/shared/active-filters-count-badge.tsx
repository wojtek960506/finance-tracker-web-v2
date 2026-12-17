import clsx from 'clsx';

type ActiveFiltersCountBadgeProps = {
  count: number;
};

/** Displays the number of active transaction filters in a compact circular badge. */
export const ActiveFiltersCountBadge = ({ count }: ActiveFiltersCountBadgeProps) => (
  <span
    aria-hidden="true"
    className={clsx(
      'inline-flex size-6 items-center justify-center rounded-full',
      'border border-1 text-xs font-semibold',
      count > 0 ? 'bg-bt-primary text-white' : 'bg-bg text-text-muted',
    )}
  >
    {count}
  </span>
);
