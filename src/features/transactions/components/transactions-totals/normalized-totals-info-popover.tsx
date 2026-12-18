import clsx from 'clsx';
import { Info } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

type NormalizedTotalsInfoPopoverProps = {
  children: ReactNode;
};

export const NormalizedTotalsInfoPopover = ({
  children,
}: NormalizedTotalsInfoPopoverProps) => {
  const { t } = useTranslation('transactions');
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const popoverId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={popoverRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-expanded={isOpen}
        aria-controls={popoverId}
        aria-label={t('normalizedTotalsEstimationNote')}
        className={clsx(
          'flex items-center gap-1 rounded-md px-1 py-0.5',
          'cursor-pointer transition-colors hover:bg-bg/50',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fg/40',
        )}
      >
        {children}
        <Info className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          id={popoverId}
          role="tooltip"
          className={clsx(
            'absolute right-0 top-full z-20 mt-2 w-60 rounded-2xl',
            'border border-fg/15 bg-modal-bg px-3 py-2 text-left shadow-lg',
          )}
        >
          <p className="text-xs text-text-muted">
            {t('normalizedTotalsEstimationTooltip')}
          </p>
        </div>
      )}
    </div>
  );
};
