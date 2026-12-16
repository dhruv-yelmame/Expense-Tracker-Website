# Expense Tracker Website

A client-side personal finance and expense tracking web application built with **React 18**, **React Bootstrap**, and **Bootstrap 5.3**, using browser `localStorage` for persistence—no build step or backend server required.

## Features

- **Public Home & Authentication (`#/`, `#/login`, `#/register`)**
  - Clean landing page (`#/`) for signed-out visitors.
  - User registration with validation (name, email, strong password rule) and automatic seeding of default Expense & Income categories.
  - Login and session persistence via `localStorage`, plus a show/hide password toggle.
- **Dashboard (`#/` when signed in)**
  - Summary cards for **Total Balance**, **Total Income**, **Total Expenses**, and **Monthly Savings** (with monthly savings rate).
  - Current **Monthly Summary** and **Yearly Summary** breakdowns.
  - **Overspending Warnings** for current-month budgets at or above 80%.
  - **Recent Transaction History** (latest 5 entries) and a **Quick Add Transaction** modal.
- **Transactions (`#/transactions`)**
  - Unified view of all income and expense entries with type filter (`All`, `Income`, `Expense`), category filter, date range (`From` / `To`), search, sorting (`Newest`, `Oldest`, `Highest ₹`, `Lowest ₹`), pagination (10 per page), edit/delete confirmations, and **CSV export**.
- **Expenses (`#/expenses`) & Income (`#/income`)**
  - Dedicated management pages with search, category/date filters, sorting, pagination, add/edit/delete workflows, and **CSV export**.
  - Expense entries support payment methods (`UPI`, `Card`, `Cash`, `Net Banking`, `Other`).
- **Categories (`#/categories`)**
  - Manage both **Expense** and **Income** categories with custom color badges, type filter buttons (`All`, `Expense`, `Income`), search, and transaction counts.
  - Prevents changing a category's type while it is used by existing transactions or budgets.
- **Budgets (`#/budgets`)**
  - Set monthly spending limits per expense category with a month selector and an overall monthly budget progress bar.
  - Visual status thresholds: **On Track** (`< 80%`), **Near Limit** (`>= 80%` warning), and **Limit Reached** (`>= 100%` danger), showing remaining or exceeded amounts.
- **Reports & Summaries (`#/reports`)**
  - **Expenses by Category**: Interactive SVG **PieChart** with optional month filter and category breakdown legend.
  - **Income vs. Expense**: **BarChart** and summary table switchable between **Monthly** and **Yearly** views.
  - **CSV Export** for all-time or month-scoped expenses.
- **My Profile (`#/profile`)**
  - View account email address and update your display name.

## Tech Stack

- **UI Framework:** React 18.3.1 & ReactDOM 18.3.1 (CDN UMD)
- **Components & Styling:** React Bootstrap 2.10.4, Bootstrap 5.3.3, Bootstrap Icons 1.11.3, custom CSS (`css/styles.css`)
- **JSX Transpilation:** `@babel/standalone` 7.25.6 (loaded directly in `index.html`)
- **Routing:** Hash-based routing (`#/`)
- **Charts:** Custom SVG `PieChart` and CSS `BarChart`
- **Formatting & Storage:** `Intl.NumberFormat("en-IN")` (`INR` / `₹`) and browser `localStorage`

## Project Structure

```text
├── index.html                    # Entry HTML loading CDN dependencies & Babel scripts
├── package.json                  # Local dev/start scripts
├── README.md
├── css/
│   └── styles.css                # Custom layout, cards, filters, and bar chart styles
├── img/
│   └── logo.png                  # App favicon
└── js/
    ├── app.jsx                   # Hash router, auth guard, and root App component
    ├── globals.jsx               # Shared React and ReactBootstrap globals
    ├── storage.js                # localStorage wrapper, useStore hook, and auth helpers
    ├── utils.js                  # Currency/date helpers, validators, filters, CSV export
    ├── components/
    │   ├── BarChart.jsx          # Income vs. Expense bar chart
    │   ├── ConfirmModal.jsx      # Reusable delete confirmation modal
    │   ├── ErrorBoundary.jsx     # Top-level React error boundary
    │   ├── ExpenseForm.jsx       # Add/Edit expense modal form
    │   ├── ExpenseTable.jsx      # Paginated expense table
    │   ├── Filters.jsx           # Search, type, category, date range, and sort bar
    │   ├── Navbar.jsx            # Responsive navbar with offcanvas mobile menu
    │   ├── PasswordInput.jsx     # Password field with visibility toggle
    │   ├── PieChart.jsx          # SVG category breakdown pie chart & legend
    │   ├── SummaryCard.jsx       # Dashboard KPI summary card
    │   └── TransactionForm.jsx   # Unified Add/Edit Income or Expense modal
    └── pages/
        ├── Budgets.jsx           # Monthly category budgets & progress tracking
        ├── Categories.jsx        # Expense & income category management
        ├── Dashboard.jsx         # Financial overview & recent transactions
        ├── Expenses.jsx          # Expenses list, filters & CSV export
        ├── Home.jsx              # Public landing page
        ├── Income.jsx            # Income list, filters & CSV export
        ├── Login.jsx             # User login page
        ├── NotFound.jsx          # 404 fallback page
        ├── Profile.jsx           # Account details & display name update
        ├── Register.jsx          # New user registration page
        ├── Reports.jsx           # Charts & monthly/yearly reports
        └── Transactions.jsx      # Combined income & expense ledger
```

## Routes

| Route | Access | Page |
| --- | --- | --- |
| `#/` | Public / Auth | Home (signed out) or Dashboard (signed in) |
| `#/login` | Public | Login |
| `#/register` | Public | Register |
| `#/transactions` | Auth | All Transactions |
| `#/expenses` | Auth | Expenses |
| `#/income` | Auth | Income |
| `#/categories` | Auth | Categories |
| `#/budgets` | Auth | Budgets |
| `#/reports` | Auth | Reports & Summaries |
| `#/profile` | Auth | My Profile |

## Run Locally

Because `@babel/standalone` loads `.jsx` files over HTTP (`file://` is blocked by browser CORS policies), serve the project using a local HTTP server:

```bash
npm run dev
```

Or run Python's built-in HTTP server directly:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

## Data Storage Note

All users, sessions, categories, expenses, income, and budgets are stored locally in your browser's `localStorage` (`et_users`, `et_session`, `et_categories`, `et_expenses`, `et_income`, `et_budgets`). Clearing browser site data will remove stored records.
