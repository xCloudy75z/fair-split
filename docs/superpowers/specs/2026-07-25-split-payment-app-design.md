# Split Payment App — Design Spec

**Date:** 2026-07-25
**Owner:** A
**Status:** Approved (chat, 2026-07-25)

## Purpose
A tiny app to split a bill/invoice between several people **fairly by income** —
each person pays in proportion to their share of the combined income, not an equal
split. Higher earners pay proportionally more.

## Core formula
For each bill:
```
person's share = (their monthly income ÷ total of all incomes) × bill amount
```

## Delivery (locked)
- **Single self-contained `index.html`** — HTML + CSS + JS inline. Double-click to open
  in any browser. No install, no server, no build step, works offline.
- **Persistence:** browser `localStorage` on the device only. No cloud, no account, no backup, no export.
- **Currency:** AED, 2 decimals.
- **Rounding:** largest-remainder method so per-person shares **always sum exactly** to the bill.
- **Users:** custom names + monthly income each.
- **Home:** running **list of bills** + per-person **grand total** across all bills.

## Pages (single file, nav toggle — no reload)
### Settings
- "Number of users" stepper (+/−) that adds/removes user rows.
- Each row: Name + Monthly income (AED).
- Auto-saves to localStorage. Removing a user with data confirms first.

### Home
- Header card: optional label + bill amount + Add button.
- List of added bills, each showing the per-person split (labelled by name).
- Grand-total section: total owed by each person across all bills.
- "Clear all bills" button (confirms first).

## Rounding algorithm (exact total)
Work in integer fils (cents):
1. `amountCents = round(amount × 100)`
2. `rawCents_i = income_i / totalIncome × amountCents`
3. `floor_i = floor(rawCents_i)`; `remainder = amountCents − Σ floor_i`
4. Give one extra fils to the `remainder` users with the largest fractional part
   (ties broken by row order).
5. `share_i = (floor_i + extra_i) / 100`

Grand total per person = Σ of that person's share across every bill (also exact).

## Edge cases
- No users configured → Home shows "Set up users in Settings first."
- Total income = 0 → fall back to **equal split**, with a small explanatory note.
- Empty / zero bill amount → no split shown; not added.
- Negative numbers blocked (min 0).

## Look & feel
- Light theme, teal accent `#5ab19a`, AED formatting, clean, mobile-friendly.
- Destructive actions (remove user, clear bills) confirm first.

## Explicitly NOT included
Accounts, cloud, backup, export, backend, multi-currency.
