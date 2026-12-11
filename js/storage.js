// All localStorage access lives in this file so a future API can replace it cleanly.
const KEYS = {
  users: "et_users",
  session: "et_session",
  categories: "et_categories",
  expenses: "et_expenses",
  income: "et_income",
  budgets: "et_budgets",
  theme: "et_theme",
};

const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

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
  } catch (err) {
    throw new Error(
      "Storage write failed (browser storage may be full). Please export a JSON backup."
    );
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
  { name: "Food", color: "#e67e22" },
  { name: "Travel", color: "#3498db" },
  { name: "Bills", color: "#e74c3c" },
  { name: "Shopping", color: "#9b59b6" },
  { name: "Health", color: "#2ecc71" },
  { name: "Other", color: "#7f8c8d" },
];

const seedCategories = (userId) => {
  DEFAULT_CATEGORIES.forEach((c) => db.add(KEYS.categories, { ...c, userId }));
};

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
    }, 60);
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

const ROLES = {
  ADMIN: "admin",
  USER: "user",
};

const normalizeRole = (role) =>
  role === ROLES.ADMIN ? ROLES.ADMIN : ROLES.USER;

function seedDefaultAdmin() {
  const users = db.list(KEYS.users);
  if (!users.some((u) => u.role === ROLES.ADMIN)) {
    const admin = db.add(KEYS.users, {
      name: "Admin",
      email: "admin@example.com",
      password: "Password1",
      role: ROLES.ADMIN,
    });
    seedCategories(admin.id);
  }
}

seedDefaultAdmin();

// Authentication helpers (demo-level localStorage auth)
function register({ name, email, password, role = ROLES.USER }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  if (db.list(KEYS.users).some((u) => u.email === cleanEmail)) {
    throw new Error("Email already registered");
  }
  const user = db.add(KEYS.users, {
    name: cleanName,
    email: cleanEmail,
    password,
    role: normalizeRole(role),
  });
  seedCategories(user.id);
  localStorage.setItem(KEYS.session, user.id);
  return user;
}

function login(email, password) {
  const cleanEmail = email.trim().toLowerCase();
  const user = db
    .list(KEYS.users)
    .find((u) => u.email === cleanEmail && u.password === password);
  if (!user) throw new Error("Invalid email or password");
  const normalized = { ...user, role: normalizeRole(user.role) };
  localStorage.setItem(KEYS.session, normalized.id);
  return normalized;
}

function logout() {
  localStorage.removeItem(KEYS.session);
  location.hash = "#/login";
}

function currentUser() {
  try {
    const id = localStorage.getItem(KEYS.session);
    if (!id) return null;
    const found = db.list(KEYS.users).find((u) => u.id === id);
    return found ? { ...found, role: normalizeRole(found.role) } : null;
  } catch {
    return null;
  }
}

function listUsersSafe() {
  return db.list(KEYS.users).map(({ id, name, email, role }) => ({
    id,
    name,
    email,
    role: normalizeRole(role),
  }));
}

function updateUserRole(actorId, targetUserId, newRole) {
  const cleanRole = normalizeRole(newRole);
  if (actorId === targetUserId && cleanRole !== ROLES.ADMIN) {
    throw new Error("You cannot demote your own active admin account");
  }
  const users = db.list(KEYS.users);
  const adminCount = users.filter((u) => normalizeRole(u.role) === ROLES.ADMIN).length;
  const target = users.find((u) => u.id === targetUserId);
  if (!target) throw new Error("User not found");
  if (
    normalizeRole(target.role) === ROLES.ADMIN &&
    cleanRole !== ROLES.ADMIN &&
    adminCount <= 1
  ) {
    throw new Error("At least one admin account is required");
  }
  db.update(KEYS.users, targetUserId, { role: cleanRole });
}

function deleteUserAccount(actorId, targetUserId) {
  if (actorId === targetUserId) {
    throw new Error("You cannot delete your own active account");
  }
  [KEYS.expenses, KEYS.income, KEYS.budgets, KEYS.categories].forEach((k) => {
    write(
      k,
      db.list(k).filter((r) => r.userId !== targetUserId)
    );
  });
  db.remove(KEYS.users, targetUserId);
}

function updateProfile(userId, name) {
  const cleanName = name.trim();
  db.update(KEYS.users, userId, { name: cleanName });
  return currentUser();
}

function changePassword(userId, currentPassword, newPassword) {
  const user = db.list(KEYS.users).find((u) => u.id === userId);
  if (!user || user.password !== currentPassword) {
    throw new Error("Current password is incorrect");
  }
  db.update(KEYS.users, userId, { password: newPassword });
}

function clearUserData(userId) {
  [KEYS.expenses, KEYS.income, KEYS.budgets, KEYS.categories].forEach((k) => {
    write(
      k,
      db.list(k).filter((r) => r.userId !== userId)
    );
  });
  seedCategories(userId);
}

// Theme helpers
const getTheme = () => {
  try {
    return localStorage.getItem(KEYS.theme) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
};

const applyTheme = (t) => {
  const theme = t === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-bs-theme", theme);
  return theme;
};

applyTheme(getTheme());

const toggleTheme = () => {
  const next =
    document.documentElement.getAttribute("data-bs-theme") === "dark"
      ? "light"
      : "dark";
  try {
    localStorage.setItem(KEYS.theme, next);
  } catch {
    // Ignore theme write failure
  }
  return applyTheme(next);
};

// JSON Backup & Restore
function getBackupSnapshot() {
  const data = {};
  Object.values(KEYS).forEach((k) => {
    data[k] = localStorage.getItem(k);
  });
  return data;
}

function restoreBackupSnapshot(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Invalid backup file format");
  }
  const allowedKeys = new Set(Object.values(KEYS));
  let restoredAny = false;
  Object.entries(data).forEach(([k, v]) => {
    if (allowedKeys.has(k) && v !== null && v !== undefined) {
      localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
      restoredAny = true;
    }
  });
  if (!restoredAny) {
    throw new Error("Backup file does not contain Expense Tracker data");
  }
  applyTheme(getTheme());
}
