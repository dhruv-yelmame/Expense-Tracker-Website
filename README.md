# Expense Tracker

Complete React + React Bootstrap frontend for managing personal expenses, income, categories, monthly budgets, reports, and JSON/CSV exports using browser `localStorage`.

## Tech Stack
- **UI:** React 18 + React Bootstrap 2.10 (Bootstrap 5.3 CSS)
- **Routing:** Hash-based (`#/`, `#/expenses`, `#/income`, `#/categories`, `#/budgets`, `#/reports`, `#/profile`, `#/login`, `#/register`)
- **Charts:** Hand-built SVG PieChart & CSS BarChart
- **Currency:** Indian Rupee (`Intl.NumberFormat('en-IN')`)
- **Storage:** Browser `localStorage` wrapped in `js/storage.js`

## Run Locally
Because Babel standalone loads `.jsx` files over HTTP (`file://` is blocked by browsers), start a local static server from this folder:

```bash
npm run dev
```

Or directly with Python:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`. (Alternatively, use VS Code's **Live Server** extension on `index.html`.)

> The earlier plain HTML/CSS/JS prototype has been archived in `legacy/`.
