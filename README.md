
# Expense Tracker Website

A personal finance management application built using **React 18, JavaScript, React Bootstrap, and Bootstrap 5.3**. It helps users manage income, expenses, budgets, and financial reports. All data is stored in browser `localStorage` without requiring a backend or database.

## Features

- **Authentication:** User registration, login, logout, and password validation.
- **Dashboard:** Displays total balance, income, expenses, savings, and recent transactions.
- **Transactions:** View, search, filter, sort, edit, and delete transactions.
- **Expenses:** Manage daily expenses and payment methods.
- **Income:** Add, update, and delete income records.
- **Categories:** Create and manage income and expense categories.
- **Budgets:** Set monthly spending limits and track expenses.
- **Reports:** View monthly/yearly summaries and financial charts.
- **Profile:** View account details and update display name.

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Application styling |
| JavaScript | Application functionality |
| React 18 | User interface development |
| React Bootstrap | UI components |
| Bootstrap 5.3 | Responsive design |
| Babel Standalone | JSX conversion |
| SVG | Charts |
| localStorage | Data storage |

## Project Structure

```text
Expense-Tracker/
│
├── index.html
├── package.json
├── README.md
│
├── css/
│   └── styles.css
│
├── img/
│   └── logo.png
│
└── js/
    ├── app.jsx
    ├── globals.jsx
    ├── storage.js
    ├── utils.js
    │
    ├── components/
    │   ├── BarChart.jsx
    │   ├── ConfirmModal.jsx
    │   ├── ErrorBoundary.jsx
    │   ├── ExpenseForm.jsx
    │   ├── ExpenseTable.jsx
    │   ├── Filters.jsx
    │   ├── Navbar.jsx
    │   ├── PasswordInput.jsx
    │   ├── PieChart.jsx
    │   ├── SummaryCard.jsx
    │   └── TransactionForm.jsx
    │
    └── pages/
        ├── Budgets.jsx
        ├── Categories.jsx
        ├── Dashboard.jsx
        ├── Expenses.jsx
        ├── Home.jsx
        ├── Income.jsx
        ├── Login.jsx
        ├── NotFound.jsx
        ├── Profile.jsx
        ├── Register.jsx
        ├── Reports.jsx
        └── Transactions.jsx
```

## Data Storage

The application uses browser `localStorage` to save user information and financial records.

| localStorage Key | Description |
|---|---|
| `et_users` | Registered user details |
| `et_session` | Current login session |
| `et_categories` | Income and expense categories |
| `et_expenses` | Expense records |
| `et_income` | Income records |
| `et_budgets` | Monthly budget details |

**Note:** Data is stored locally in the browser. Clearing browser site data will remove the saved records.

## Application Routes

| Route | Page |
|---|---|
| `#/` | Home / Dashboard |
| `#/login` | Login |
| `#/register` | Registration |
| `#/transactions` | Transactions |
| `#/expenses` | Expenses |
| `#/income` | Income |
| `#/categories` | Categories |
| `#/budgets` | Budgets |
| `#/reports` | Reports |
| `#/profile` | My Profile |

## How to Run Locally

**Option 1: Using npm**

```bash
npm run dev
```

**Option 2: Using Python**

```bash
python -m http.server 8000
```

Open the following URL in your browser:

```text
http://localhost:8000
```

A local HTTP server is required because the application loads JSX files using Babel Standalone.

## Project Summary

The Expense Tracker Website is a frontend-based personal finance application that allows users to manage income, expenses, categories, and monthly budgets while viewing financial summaries and reports.

**No backend or database is required.**
