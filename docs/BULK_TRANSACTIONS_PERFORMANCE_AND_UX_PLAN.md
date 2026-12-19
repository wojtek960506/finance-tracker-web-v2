# Bulk Transactions (`/transactions/new/bulk`) — Performance & UX Plan

## Background & Root Causes

Currently, typing or changing a value in any cell of `/transactions/new/bulk` degrades as the number of rows $N$ grows:

1. **Top-level `useWatch` on the entire `rows` array**
   - `useCreateBulkTransaction` (`src/features/transactions/components/create-transaction/create-bulk-transaction/use-create-bulk-transaction/use-create-bulk-transaction.ts`) calls `useWatch({ control: form.control, name: 'rows' })`.
   - Every keystroke or select change in any column re-renders `CreateBulkTransaction` and all $N$ `BulkTransactionRow` components (plus all nested `*RowFields`).
   - Neither `BulkTransactionRow` nor `*RowFields` is memoized, and `CreateBulkTransaction` passes fresh inline callbacks (`onSetRowKind`, `onDeleteRow`, `onAddNewInstrument`) plus `registerKindSelectTrigger(index)` (which returns a new ref callback every render in `useBulkRowFocus`).
   - `CreateBulkTransaction` and `BulkTransactionRow` only ever read `row.kind` (for `meaningfulRows.length`, `showLabels`, `isDeleteDisabled`, and switching which `*RowFields` to render).

2. **Repeated per-cell `useQuery` observers and `useMemo` sorting/filtering**
   - `CurrencySelectField`, `NamedResourceSelectField`, and `InstrumentSelectField` each run `useQuery` per cell instance.
   - `NamedResourceSelectField` (`src/features/transactions/components/shared/named-resource-select-field/named-resource-select-field.tsx`) defaults `excludedSystemNames = []` and receives `[TRANSFER_CATEGORY, EXCHANGE_CATEGORY]` inline in `StandardRowFields`, creating a new array reference on every render and invalidating `useMemo` for filtering and `Intl.Collator` sorting on every cell.

3. **Full form reset on row duplication**
   - `duplicateLastRow` (`use-bulk-row-actions.ts`) calls `form.reset({ rows: nextRows }, ...)` instead of `append(cloneBulkTransactionRowValues(lastRow))`, re-initializing all existing rows.

---

## Implementation Plan

### Step 1: Isolate row subscriptions & memoize rows

- Remove `useWatch({ control: form.control, name: 'rows' })` from `useCreateBulkTransaction`.
- Track/derive only row `kind` values at the list level (e.g. watching `rows.${index}.kind` per row or deriving `meaningfulRowsCount` / `showLabels` from kinds only) so editing `date`, `description`, `amount`, `currency`, `categoryId`, `paymentMethodId`, `accountId`, or `note` never re-renders `CreateBulkTransaction` or sibling rows.
- Wrap `BulkTransactionRow`, `StandardRowFields`, `TransferRowFields`, `ExchangeRowFields`, and `InvestmentRowFields` in `React.memo`.
- Stabilize row action handlers (`setRowKind`, `deleteRow`, `setCreateInstrumentRowIndex`) with `useCallback` and pass `index` where appropriate so row components receive stable prop references.
- Cache per-index ref callbacks in `useBulkRowFocus` instead of returning a new function on every render.
- Update `duplicateLastRow` in `use-bulk-row-actions.ts` to use `append(cloneBulkTransactionRowValues(lastRow))` instead of `form.reset(...)`.

### Step 2: Preload & reuse select options at the page level

- Fetch `currencies`, `categories`, `paymentMethods`, `accounts`, and `instruments` **once** in `useCreateBulkTransaction` via `useQuery` (keeping React Query cache integration so `CreateInstrumentModal` continues to refresh `instruments` automatically).
- Pre-filter and pre-sort `favoriteResources` / `otherResources` once per resource kind at the page level.
- Stabilize `excludedSystemNames` in `NamedResourceSelectField` (module-level empty array default) and `StandardRowFields` (module-level constant for `[TRANSFER_CATEGORY, EXCHANGE_CATEGORY]`).
- Pass the precomputed option lists down to the row select fields (either as optional preloaded-options props on `CurrencySelectField`, `NamedResourceSelectField`, and `InstrumentSelectField` with `useQuery` fallback for other pages, or via a lightweight `BulkSelectOptionsContext`).

### Step 3: Default currency to system `baseCurrency`

- Read `baseCurrency` from `useSettingsStore((state) => state.baseCurrency)` in `useCreateBulkTransaction`.
- Pass `baseCurrency` into `getDefaultBulkTransactionRowValues(baseCurrency)` (and `appendRow` / `setRowKind` / `deleteRow` when resetting the last row) to pre-fill:
  - `standardValues.currency`
  - `transferValues.currency`
  - `investmentValues.currency`
- Leave `exchangeValues.currencyExpense` and `exchangeValues.currencyIncome` empty.
- Verify `getMeaningfulBulkTransactionRows` (`row.kind !== ''`) continues to ignore untouched rows so the discard modal is not triggered by the pre-filled currency.

### Step 4: Subtle row highlighting for inflow vs. outflow

- In `BulkTransactionRow`, subscribe only to the current row's direction:
  - `standard`: `transactionType === 'income'` (inflow) vs. `transactionType === 'expense'` (outflow).
  - `investment`: `operationKind === 'sell'` (inflow) vs. `operationKind === 'buy'` (outflow).
- Apply a subtle semantic background and border tint on the row container (`bg-bt-primary/5 border-bt-primary/20` for inflow, `bg-destructive/5 border-destructive/20` for outflow, keeping `bg-bg/30 border-fg/10` for neutral/transfer/exchange/unselected rows).

### Step 5: Description autocomplete (follow-up with backend support)

- **Backend**: Add a lightweight endpoint (e.g. `GET /api/transactions/descriptions` returning distinct descriptions from the last 30 days ordered by frequency/recency).
- **Frontend**: Fetch suggestions once on mount in `useCreateBulkTransaction`, render a single shared `<datalist id="bulk-descriptions">` at the page level, and attach `list="bulk-descriptions"` to each row's description `<Input>` to avoid per-row Combobox overhead.

---

## Verification

After each implementation step, run:

```bash
npx vitest run src/features/transactions/components/create-transaction/create-bulk-transaction/create-bulk-transaction.test.tsx
pnpm tsc --noEmit
npm run fix
```
