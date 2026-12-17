# Backend Specification: Home Dashboard Summary V2 (`GET /api/dashboard/summary`)

**Target:** Backend Team (`finance-tracker-api`)  
**Related Spec:** [BACKEND_DASHBOARD_SUMMARY_SPEC.md](./BACKEND_DASHBOARD_SUMMARY_SPEC.md)  
**Status:** Ready for Implementation

---

## 1. Overview of Changes

Extend **only `GET /api/dashboard/summary`** to support **6 summary cards** on the Home Dashboard and fix inflated transaction totals caused by internal transfers (all other endpoints such as `/api/net-worth/*`, `/api/transactions/totals`, `/api/investments/*`, `/api/vehicles/*`, and `/api/sports/*` remain unchanged):

1. **Add `netWorth` summary** (normalized to `baseCurrency`) including **0-income survival months** (`survivalMonths`) calculated over the **last 12 months**.
2. **Exclude internal transfers** (`myAccount` / `"Przelew wewnętrzny"`) from `transactions` totals and counts so transferring money between a user's own accounts does not inflate spending and income.

---

## 2. Endpoint & Query Parameters

`GET /api/dashboard/summary`

No new required query parameters. Existing parameters remain:

| Parameter      | Type            | Required | Default | Description                                                             |
| :------------- | :-------------- | :------- | :------ | :---------------------------------------------------------------------- |
| `baseCurrency` | `string` (enum) | No       | `"PLN"` | Target base currency for net worth, investments, and normalized totals. |
| `recentLimit`  | `integer`       | No       | `10`    | Number of recent transactions to return (clamped 1–20).                 |

---

## 3. Updated Response Schema

Add `netWorth` to `DashboardSummaryResponse`:

```typescript
export interface DashboardNetWorthSummary {
  total: number; // Total net worth (liquidCash + investments) in baseCurrency
  liquidCash: number; // Total bank account balances in baseCurrency
  investments: number; // Total investment portfolio valuation in baseCurrency
  survivalMonths: number | null; // 0-income survival horizon over last 12 months; null if avg expenses <= 0
}

export interface DashboardSummaryResponse {
  baseCurrency: string;
  netWorth: DashboardNetWorthSummary; // NEW
  transactions: DashboardTransactionsSummary;
  investments: DashboardInvestmentsSummary;
  vehicles: DashboardVehiclesSummary;
  sports: DashboardSportsSummary;
  recentTransactions: TransactionResponse[];
}
```

---

## 4. Backend Aggregation Rules

### 4.1 `netWorth` & `survivalMonths`

1. **`total`, `liquidCash`, `investments`**:
   - Reuse the existing `GET /api/net-worth/` service logic normalized to `baseCurrency`.
   - `total = liquidCash + investments`.

2. **`survivalMonths` (0-income baseline, up to 12 completed calendar months)**:
   - Reuse the `zeroIncomeBaseline.netWorthMonths` calculation from `GET /api/net-worth/independence`:
     - Window covers **completed calendar months** (up to 12 months prior to the current incomplete month).
     - For newer users with fewer than 12 completed months of history, `monthsCount` is clamped to their actual number of completed months (`1`–`12`).
     - Compute `avgMonthlyGrossExpenses` = total non-trashed `expense` transactions in the window (normalized to `baseCurrency`, **excluding internal transfers** `myAccount` and `exchange`) divided by `monthsCount`.
     - If the user has no completed-month history yet (first-month user) or `avgMonthlyGrossExpenses <= 0`: `survivalMonths = null`.
     - If `total <= 0` and `avgMonthlyGrossExpenses > 0`: `survivalMonths = 0`.
     - Otherwise: `survivalMonths = total / avgMonthlyGrossExpenses`.
   - No `isPerpetual` flag or work vs. non-work income classification is needed because this metric assumes 0 income.

### 4.2 `transactions` — Exclude Internal Transfers

Currently, `transactions` aggregates all non-trashed `expense` and `income` rows, which includes internal transfers (`category.type = 'system'` and `category.name = 'myAccount'`).

Update the `transactions` aggregation in `GET /api/dashboard/summary` to:

- **Exclude** transactions whose category is the system `myAccount` category (`"Przelew wewnętrzny"`).
- **Recommended:** Also exclude system `exchange` transactions (`kind = 'exchange'`) from `totalExpenseAmount`, `totalIncomeAmount`, `netAmount`, and `byCurrency`, since currency conversions between own accounts are also not real spending/income.
- **Note on `recentTransactions`:** Keep `recentTransactions` returning the latest transactions as-is (including transfers) so the user still sees recent account activity in the feed.
- **Note on `baseCurrency`:** Ensure `transactions.totalExpenseAmount`, `transactions.totalIncomeAmount`, and `transactions.netAmount` are normalized to `baseCurrency` (while `byCurrency` keeps per-currency raw totals).

---

## 5. Complete Example JSON Response

All existing fields (`investments`, `vehicles`, `sports`, `recentTransactions`) remain unchanged in the response alongside the new `netWorth` block and updated `transactions` totals:

```json
{
  "baseCurrency": "PLN",
  "netWorth": {
    "total": 142500.0,
    "liquidCash": 88299.25,
    "investments": 54200.75,
    "survivalMonths": 28.5
  },
  "transactions": {
    "totalItems": 118,
    "totalExpenseAmount": 9840.5,
    "totalIncomeAmount": 22400.0,
    "netAmount": 12559.5,
    "byCurrency": {
      "PLN": {
        "totalItems": 106,
        "totalExpenseAmount": 8200.5,
        "totalIncomeAmount": 22400.0,
        "netAmount": 14199.5
      }
    }
  },
  "investments": {
    "totalCurrentValue": 54200.75,
    "totalNetInvested": 48000.0,
    "totalPnL": 6200.75,
    "roiPercentage": 12.92,
    "instrumentsCount": 5,
    "netAmount": 6200.75
  },
  "vehicles": {
    "totalVehicles": 1,
    "totalSpentPln": 4200.0,
    "totalFuelSpentPln": 2500.0,
    "totalMaintenanceSpentPln": 1400.0,
    "totalEquipmentSpentPln": 300.0,
    "netAmount": -4200.0
  },
  "sports": {
    "totalCostPln": 1250.0,
    "totalEntries": 24,
    "categoriesCount": 3,
    "netAmount": -1250.0
  },
  "recentTransactions": [
    {
      "id": "tx-1",
      "amount": 120.5,
      "transactionType": "expense"
    }
  ]
}
```
