// Formatters, validators, business logic, filters, and export utilities

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const todayISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const thisMonth = () => todayISO().slice(0, 7);
const thisYear = () => todayISO().slice(0, 4);
const monthOf = (isoDate) => (isoDate ? String(isoDate).slice(0, 7) : "");
const yearOf = (isoDate) => (isoDate ? String(isoDate).slice(0, 4) : "");

const sum = (rows) => rows.reduce((t, r) => t + (Number(r.amount) || 0), 0);

// Validation Rules (Section 10)
const AMOUNT_RE = /^\d+(\.\d{1,2})?$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RE = /^(?=.*\d)(?=.*[A-Z]).{8,}$/;

function validateAmount(val) {
  const s = String(val ?? "").trim();
  if (!s || !AMOUNT_RE.test(s) || Number(s) <= 0) {
    return "Enter an amount greater than 0 (max 2 decimals)";
  }
  return "";
}

function validateExpense(f) {
  const e = {};
  const amtErr = validateAmount(f.amount);
  if (amtErr) e.amount = amtErr;

  if (!f.date) {
    e.date = "Date is required";
  } else if (f.date > todayISO()) {
    e.date = "Date cannot be in the future";
  }

  if (!f.categoryId) e.categoryId = "Select a category";
  if ((f.note || "").length > 200) e.note = "Note is too long (max 200 characters)";
  return e;
}

function validateIncome(f) {
  const e = {};
  if (!f.categoryId && (!f.source || f.source.trim().length < 2)) {
    e.categoryId = "Select an income category";
  }
  const amtErr = validateAmount(f.amount);
  if (amtErr) e.amount = amtErr;

  if (!f.date) {
    e.date = "Date is required";
  } else if (f.date > todayISO()) {
    e.date = "Date cannot be in the future";
  }

  if ((f.note || "").length > 200) e.note = "Description is too long (max 200 characters)";
  return e;
}

function validateCategory(f, existing = [], editingId = null) {
  const e = {};
  const clean = (f.name || "").trim();
  const targetType = f.type === "income" ? "income" : "expense";
  if (clean.length < 2) {
    e.name = "Enter a category name (min 2 characters)";
  } else if (
    existing.some(
      (c) =>
        c.id !== editingId &&
        categoryType(c) === targetType &&
        c.name.trim().toLowerCase() === clean.toLowerCase()
    )
  ) {
    e.name = "Category already exists for this type";
  }
  if (!/^#[0-9a-fA-F]{6}$/.test(f.color || "")) {
    e.color = "Pick a valid color";
  }
  return e;
}

function validateBudget(f, existing = [], editingId = null) {
  const e = {};
  if (!f.categoryId) e.categoryId = "Select a category";
  if (!f.month || !/^\d{4}-\d{2}$/.test(f.month)) {
    e.month = "Select a valid month";
  }
  const amtErr = validateAmount(f.limit);
  if (amtErr) e.limit = amtErr;

  if (
    f.categoryId &&
    f.month &&
    existing.some(
      (b) =>
        b.id !== editingId &&
        b.categoryId === f.categoryId &&
        b.month === f.month
    )
  ) {
    e.categoryId = "Budget already exists for this category and month";
  }
  return e;
}

function validateRegister(f) {
  const e = {};
  if (!f.name || f.name.trim().length < 2) {
    e.name = "Enter your name (min 2 characters)";
  }
  if (!f.email || !EMAIL_RE.test(f.email.trim())) {
    e.email = "Enter a valid email";
  }
  if (!f.password || !PASSWORD_RE.test(f.password)) {
    e.password = "Weak password (min 8 chars, 1 number, 1 uppercase)";
  }
  return e;
}

function validateLogin(f) {
  const e = {};
  if (!f.email || !EMAIL_RE.test(f.email.trim())) {
    e.email = "Enter a valid email";
  }
  if (!f.password) {
    e.password = "Enter your password";
  }
  return e;
}

// Filters, sorting, pagination, debounce
function applyFilters(rows, f, categoriesById = {}) {
  const q = (f.q || "").trim().toLowerCase();
  return rows
    .filter((r) => !f.type || (r.type || "expense") === f.type)
    .filter((r) => !f.from || r.date >= f.from)
    .filter((r) => !f.to || r.date <= f.to)
    .filter((r) => !f.categoryId || r.categoryId === f.categoryId)
    .filter((r) => {
      if (!q) return true;
      const catName = (categoriesById[r.categoryId]?.name || "").toLowerCase();
      return (
        (r.note || "").toLowerCase().includes(q) ||
        (r.source || "").toLowerCase().includes(q) ||
        (r.method || "").toLowerCase().includes(q) ||
        catName.includes(q) ||
        String(r.amount || "").includes(q)
      );
    })
    .sort((a, b) => {
      if (f.sort === "amount") return Number(b.amount) - Number(a.amount);
      if (f.sort === "amount_asc") return Number(a.amount) - Number(b.amount);
      if (f.sort === "date_asc") {
        return String(a.date || "").localeCompare(String(b.date || ""));
      }
      return String(b.date || "").localeCompare(String(a.date || ""));
    });
}

const PAGE_SIZE = 10;
const pageRows = (rows, page) =>
  rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
const pageCount = (rows) => Math.max(1, Math.ceil(rows.length / PAGE_SIZE));

function useDebounce(value, ms = 250) {
  const [v, setV] = useState(value);
  useEffect(() => {
    if (!value) {
      setV("");
      return undefined;
    }
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

// Budget status
function budgetStatus(spent, limit) {
  const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
  return {
    pct,
    variant: pct >= 100 ? "danger" : pct >= 80 ? "warning" : "success",
  };
}

// File download, CSV export, JSON backup/restore
function download(filename, text, type) {
  const a = document.createElement("a");
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportCSV(rows, filename = "expenses.csv") {
  if (!rows.length) return false;
  const head = Object.keys(rows[0]);
  const esc = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const csv = [
    head.map(esc).join(","),
    ...rows.map((r) => head.map((h) => esc(r[h])).join(",")),
  ];
  download(filename, "\uFEFF" + csv.join("\n"), "text/csv;charset=utf-8");
  return true;
}

const PAYMENT_METHODS = ["UPI", "Card", "Cash", "Net Banking", "Other"];
