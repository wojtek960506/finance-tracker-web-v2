# Frontend Implementation Plan: Home Dashboard V2 (6 Cards)

**Prerequisites:** Backend updates from [BACKEND_DASHBOARD_SUMMARY_V2_SPEC.md](./BACKEND_DASHBOARD_SUMMARY_V2_SPEC.md) deployed / available in OpenAPI schema.  
**Target Module:** `src/features/dashboard/`

---

## 1. Goal

Expand the Home Dashboard summary grid from **4 cards** to **6 cards** in a balanced `3×2` desktop layout (`sm:grid-cols-2 lg:grid-cols-3`):

1. **Wartość majątku** (`netWorth`) → links to `/net-worth`
2. **Czas przetrwania (0 dochodu)** (`survival`) → links to `/net-worth`
3. **Transakcje** (`transactions`, now transfer-free from backend) → links to `/transactions`
4. **Inwestycje** (`investments`) → links to `/investments/portfolio`
5. **Pojazdy** (`vehicles`) → links to `/vehicles`
6. **Sport** (`sports`) → links to `/sports`

---

## 2. Step-by-Step Implementation

### Step 1: Regenerate API Types

- Run `pnpm generate:types` (`node scripts/generate-types.mjs`) to regenerate `src/shared/types/api.generated.ts` from the updated backend OpenAPI spec so `DashboardSummaryResponse` includes `netWorth: { total, liquidCash, investments, survivalMonths }`.
- Verify `src/features/dashboard/api/types.ts` (and `get-dashboard-summary.ts` if any normalization/mapping exists) picks up `netWorth` cleanly.

### Step 2: Update Dashboard Constants (`src/features/dashboard/consts.ts`)

- Add route entry in `DASHBOARD_ROUTES`:
  - `netWorth: '/net-worth'`
- Add card styling configs in `DOMAIN_CARD_CONFIG`:
  - `netWorth`: icon (e.g. `Landmark` or `Wallet` from `lucide-react`), color/bg/borderHover classes, `route: DASHBOARD_ROUTES.netWorth`.
  - `survival`: icon (e.g. `ShieldCheck` or `Hourglass` from `lucide-react`), color/bg/borderHover classes, `route: DASHBOARD_ROUTES.netWorth`.

### Step 3: Update `DashboardSummaryCards` (`src/features/dashboard/components/summary-cards/dashboard-summary-cards.tsx`)

- Update grid class from `lg:grid-cols-4` to `sm:grid-cols-2 lg:grid-cols-3` (respecting the 100-char line limit / `clsx`).
- Render the 6 cards in order:
  1. **Wartość majątku** (`data-testid="dashboard-card-net-worth"`):
     - `primaryValue`: `formatCurrency(netWorth.total, baseCurrency, lang)`
     - `primaryLabel`: total net worth label
     - `secondaryValue` / `secondaryLabel`: `liquidCash` and `investments` summary (or `liquidCash` amount + label)
     - `to`: `/net-worth`
  2. **Czas przetrwania (0 dochodu)** (`data-testid="dashboard-card-survival"`):
     - If `netWorth.survivalMonths !== null` (strict `!== null` check so `0` when net worth `<= 0` renders as `0` months rather than `—`):
       - `primaryValue`: `formatTruncatedDecimal(netWorth.survivalMonths, lang)` + unit (`mies.` / `months`) — reuse `formatTruncatedDecimal` and `formatHorizonYearsAndMonths` from `@net-worth/utils` (or extract to `@shared/utils` if cross-feature coupling is undesirable).
       - `secondaryValue` / `secondaryLabel`: `formatHorizonYearsAndMonths(netWorth.survivalMonths, tNetWorth)` + subtitle indicating 0-income / last 12 months basis.
     - If `netWorth.survivalMonths === null`:
       - `primaryValue`: `'—'` with a short empty/no-expenses hint.
     - `to`: `/net-worth`
  3. **Transakcje** (`data-testid="dashboard-card-transactions"`) — unchanged structure, now displaying transfer-free totals from backend.
  4. **Inwestycje** (`data-testid="dashboard-card-investments"`)
  5. **Pojazdy** (`data-testid="dashboard-card-vehicles"`)
  6. **Sport** (`data-testid="dashboard-card-sports"`)

### Step 4: Add Translations (`src/shared/i18n/locales/{en,pl,de,ru}/dashboard.json`)

- Add `cards.netWorth.*` (`title`, `total`, `liquidCash`, `investments`, `action`) and `cards.survival.*` (`title`, `subtitle`, `noData`, `action`) keys to all 4 locale files (`en`, `pl`, `de`, `ru`).
- Ensure pluralization keys for months/years are available (either in `dashboard.json` or shared from `net-worth.json`).

### Step 5: Update Tests & Verify

- Update mock `DashboardSummaryResponseDTO` fixtures in:
  - `src/features/dashboard/api/dashboard-api.test.ts`
  - `src/features/dashboard/components/summary-cards/dashboard-summary-cards.test.tsx`
  - `src/features/dashboard/components/dashboard-page.test.tsx`
- Add assertions for:
  - Rendering all 6 cards in the expected order.
  - `netWorth` formatting and link to `/net-worth`.
  - `survivalMonths` rendering positive (`28.5` / `2 years 4 months`), zero (`0` when net worth `<= 0`), and `null` (`—` when 12-month avg expenses `<= 0`) states.
- Run verification checks:
  ```bash
  npx vitest run src/features/dashboard
  pnpm tsc --noEmit
  npm run fix
  ```
