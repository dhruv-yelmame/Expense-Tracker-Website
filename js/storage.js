// Simple Local Storage wrapper keeping all data in one place.
const KEYS = {
  users: "et_users",
  session: "et_session",
  categories: "et_categories",
  expenses: "et_expenses",
  income: "et_income",
  budgets: "et_budgets",
};

const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const read = (key) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const write = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    throw new Error("Storage write failed (browser storage may be full).");
  }
};

const db = {
  list: (key) => read(key),
  add: (key, item) => {
    const row = { ...item, id: uid() };
    write(key, [...read(key), row]);
    return row;
  },
  update: (key, id, changes) => {
    write(
      key,
      read(key).map((r) => (r.id === id ? { ...r, ...changes } : r))
    );
  },
  remove: (key, id) => {
    write(
      key,
      read(key).filter((r) => r.id !== id)
    );
  },
};

const DEFAULT_CATEGORIES = [
  { name: "Food", color: "#e67e22", type: "expense" },
  { name: "Travel", color: "#3498db", type: "expense" },
  { name: "Bills", color: "#e74c3c", type: "expense" },
  { name: "Shopping", color: "#9b59b6", type: "expense" },
  { name: "Health", color: "#2ecc71", type: "expense" },
  { name: "Other", color: "#7f8c8d", type: "expense" },
  { name: "Salary", color: "#198754", type: "income" },
  { name: "Freelance", color: "#0dcaf0", type: "income" },
  { name: "Investments", color: "#20c997", type: "income" },
  { name: "Other Income", color: "#6c757d", type: "income" },
];

const categoryType = (cat) => (cat?.type === "income" ? "income" : "expense");

const seedCategories = (userId) => {
  DEFAULT_CATEGORIES.forEach((c) => db.add(KEYS.categories, { ...c, userId }));
};

function ensureIncomeCategories(userId) {
  if (!userId) return;
  const userCats = db.list(KEYS.categories).filter((c) => c.userId === userId);
  const hasIncomeCats = userCats.some((c) => c.type === "income");
  if (!hasIncomeCats) {
    DEFAULT_CATEGORIES.filter((c) => c.type === "income").forEach((c) => {
      const exists = userCats.some(
        (existing) => existing.name.trim().toLowerCase() === c.name.toLowerCase()
      );
      if (!exists) {
        db.add(KEYS.categories, { ...c, userId });
      }
    });
  }
}

function useStore(key, userId) {
  const [rows, setRows] = useState(() => db.list(key));
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setRows(db.list(key));
  }, [key]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setRows(db.list(key));
      setLoading(false);
    }, 50);
    return () => clearTimeout(timer);
  }, [key, userId]);

  const items = useMemo(
    () => rows.filter((r) => r.userId === userId),
    [rows, userId]
  );

  return {
    items,
    loading,
    refresh,
    add: (item) => {
      const created = db.add(key, { ...item, userId });
      refresh();
      return created;
    },
    update: (id, chg) => {
      db.update(key, id, chg);
      refresh();
    },
    remove: (id) => {
      db.remove(key, id);
      refresh();
    },
  };
}

// Simple authentication helpers (no roles, no auto-seeded admin)
function register({ name, email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  if (db.list(KEYS.users).some((u) => u.email === cleanEmail)) {
    throw new Error("Email already registered");
  }
  const user = db.add(KEYS.users, {
    name: cleanName,
    email: cleanEmail,
    password,
  });
  seedCategories(user.id);
  try {
    localStorage.setItem(KEYS.session, user.id);
  } catch {
    throw new Error("Could not save login session (browser storage may be full).");
  }
  return user;
}

function login(email, password) {
  const cleanEmail = email.trim().toLowerCase();
  const user = db
    .list(KEYS.users)
    .find((u) => u.email === cleanEmail && u.password === password);
  if (!user) throw new Error("Invalid email or password");
  try {
    localStorage.setItem(KEYS.session, user.id);
  } catch {
    throw new Error("Could not save login session (browser storage may be full).");
  }
  return user;
}

function logout() {
  try {
    localStorage.removeItem(KEYS.session);
  } catch {
    // Ignore storage errors on logout
  }
  location.hash = "#/";
}

function currentUser() {
  try {
    const id = localStorage.getItem(KEYS.session);
    if (!id) return null;
    return db.list(KEYS.users).find((u) => u.id === id) || null;
  } catch {
    return null;
  }
}

function updateProfile(userId, name) {
  const cleanName = name.trim();
  db.update(KEYS.users, userId, { name: cleanName });
  return currentUser();
}
