const normalizeHash = () => {
  const h = location.hash;
  return !h || h === "#" ? "#/" : h;
};

function useHash() {
  const [hash, setHash] = useState(normalizeHash);
  useEffect(() => {
    const onChange = () => setHash(normalizeHash());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return hash;
}

function App() {
  const hash = useHash();
  const [authRev, setAuthRev] = useState(0);

  const user = useMemo(() => currentUser(), [authRev, hash]);

  const isAuthPage = hash === "#/login" || hash === "#/register";
  const isPublicHome = !user && hash === "#/";

  useEffect(() => {
    if (user) {
      ensureIncomeCategories(user.id);
    }
  }, [user?.id]);

  useEffect(() => {
    const liveHash = normalizeHash();
    const liveAuthPage = liveHash === "#/login" || liveHash === "#/register";
    const livePublicHome = !user && liveHash === "#/";
    if (!user && !liveAuthPage && !livePublicHome) {
      location.hash = "#/login";
    } else if (user && liveAuthPage) {
      location.hash = "#/";
    }
  }, [user, hash]);

  if (!user && !isAuthPage && !isPublicHome) return null;
  if (user && isAuthPage) return null;

  const handleLogout = () => {
    logout();
    setAuthRev((n) => n + 1);
  };

  let Page = NotFound;
  if (!user) {
    if (hash === "#/") Page = Home;
    else if (hash === "#/login") Page = Login;
    else if (hash === "#/register") Page = Register;
  } else {
    const privatePages = {
      "#/": Dashboard,
      "#/transactions": Transactions,
      "#/expenses": Expenses,
      "#/income": Income,
      "#/categories": Categories,
      "#/budgets": Budgets,
      "#/reports": Reports,
      "#/profile": Profile,
    };
    Page = privatePages[hash] || NotFound;
  }

  return (
    <>
      <AppNavbar user={user} hash={hash} onLogout={handleLogout} />
      <Container fluid="xxl" className="py-4 px-3 px-xl-4">
        <Page
          user={user}
          onAuthChange={() => setAuthRev((n) => n + 1)}
        />
      </Container>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
