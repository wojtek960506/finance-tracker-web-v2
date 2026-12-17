import clsx from 'clsx';
import type { ReactNode } from 'react';

import { ActiveFilterIndicator } from '../active-filter-indicator';

type FilterFieldLabelProps = {
  title: ReactNode;
  children: ReactNode;
  headerAction?: ReactNode;
  className?: string;
  titleClassName?: string;
  isActive?: boolean;
};

export const FilterFieldLabel = ({
  title,
  children,
  headerAction,
  className,
  titleClassName = 'font-semibold',
  isActive = false,
}: FilterFieldLabelProps) => {
  return (
    <div
      className={clsx(
        'flex min-w-0 max-w-full flex-col gap-1 text-sm sm:text-base',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className={clsx(titleClassName, isActive && 'text-foreground font-bold')}>
            {title}
          </span>
          {isActive && <ActiveFilterIndicator />}
        </div>
        {headerAction}
      </div>
      {children}
    </div>
  );
};
