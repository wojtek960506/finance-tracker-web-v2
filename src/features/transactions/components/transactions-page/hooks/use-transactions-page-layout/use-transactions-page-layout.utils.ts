import type {
  GetLayoutModeArgs,
  GetLayoutStateArgs,
  GetNextPanelStateArgs,
  GetOpenPanelsArgs,
  TransactionsPageLayoutMode,
  TransactionsPageLayoutState,
  TransactionsPageNextPanelState,
  TransactionsPagePanelsState,
  TransactionsPageVisiblePanel,
} from './use-transactions-page-layout.types';

export const getLayoutMode = ({
  isLgScreen,
  isXlScreen,
}: GetLayoutModeArgs): TransactionsPageLayoutMode => {
  if (isXlScreen) return 'three-column';
  if (isLgScreen) return 'two-column';

  return 'single-column';
};

export const getOpenPanels = ({
  layoutMode,
  isTransactionsFiltersOpen,
  isTransactionsTotalsOpen,
}: GetOpenPanelsArgs): TransactionsPagePanelsState => {
  if (layoutMode === 'three-column') {
    return {
      visiblePanel: null,
      isFiltersOpen: true,
      isTotalsOpen: true,
    };
  }

  if (layoutMode === 'two-column') {
    const visiblePanel: Exclude<TransactionsPageVisiblePanel, null> =
      isTransactionsFiltersOpen ? 'filters' : 'totals';

    return {
      visiblePanel,
      isFiltersOpen: visiblePanel === 'filters',
      isTotalsOpen: visiblePanel === 'totals',
    };
  }

  const visiblePanel: TransactionsPageVisiblePanel = isTransactionsFiltersOpen
    ? 'filters'
    : isTransactionsTotalsOpen
      ? 'totals'
      : null;

  return {
    visiblePanel,
    isFiltersOpen: visiblePanel === 'filters',
    isTotalsOpen: visiblePanel === 'totals',
  };
};

export const getLayoutState = ({
  layoutMode,
  isFiltersOpen,
  isTotalsOpen,
}: GetLayoutStateArgs): TransactionsPageLayoutState => ({
  isDrawerPanels: layoutMode === 'single-column',
  isSharedSidebarVisible: layoutMode === 'two-column' && (isFiltersOpen || isTotalsOpen),
  isLargeSidebarLayout: layoutMode === 'three-column' && (isFiltersOpen || isTotalsOpen),
});

export const getNextPanelState = ({
  layoutMode,
  panel,
  visiblePanel,
}: GetNextPanelStateArgs): TransactionsPageNextPanelState => {
  if (layoutMode === 'three-column') {
    return {
      isTransactionsFiltersOpen: true,
      isTransactionsTotalsOpen: true,
    };
  }

  if (layoutMode === 'two-column') {
    return {
      isTransactionsFiltersOpen: panel === 'filters',
      isTransactionsTotalsOpen: panel === 'totals',
    };
  }

  const isPanelVisible = visiblePanel === panel;

  return {
    isTransactionsFiltersOpen: !isPanelVisible && panel === 'filters',
    isTransactionsTotalsOpen: !isPanelVisible && panel === 'totals',
  };
};
