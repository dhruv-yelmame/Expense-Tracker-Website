function useHash() {
  const [hash, setHash] = useState(location.hash || "#/");
  useEffect(() => {
    const onChange = () => setHash(location.hash || "#/");
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return hash;
}

function App() {
  const hash = useHash();
  const [authRev, setAuthRev] = useState(0);
  const [theme, setTheme] = useState(() => getTheme());
  const toast = useToast();

  const user = useMemo(() => currentUser(), [authRev, hash]);
  const isPublic = hash === "#/login" || hash === "#/register";

  useEffect(() => {
    if (!user && !isPublic) {
      location.hash = "#/login";
    } else if (user && isPublic) {
      location.hash = "#/";
    }
  }, [user, isPublic]);

  if (!user && !isPublic) return null;
  if (user && isPublic) return null;

  const handleToggleTheme = () => {
    const next = toggleTheme();
    setTheme(next);
  };

  const handleLogout = () => {
    logout();
    setAuthRev((n) => n + 1);
    toast.success("Logged out");
  };

  const pages = {
    "#/": Dashboard,
    "#/expenses": Expenses,
    "#/income": Income,
    "#/categories": Categories,
    "#/budgets": Budgets,
    "#/reports": Reports,
    "#/profile": Profile,
    "#/admin": Admin,
    "#/login": Login,
    "#/register": Register,
  };

  const Page = pages[hash] || NotFound;

  return (
    <>
      {user && (
        <AppNavbar
          user={user}
          hash={hash}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onLogout={handleLogout}
        />
      )}
      <Container className="py-4">
        <Page
          user={user}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onAuthChange={() => setAuthRev((n) => n + 1)}
        />
      </Container>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <ToastProvider>
      <App />
    </ToastProvider>
  </ErrorBoundary>
);
