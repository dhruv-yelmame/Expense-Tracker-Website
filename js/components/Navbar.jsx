function AppNavbar({ user, hash, theme, onToggleTheme, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: "#/", label: "Dashboard" },
    { href: "#/expenses", label: "Expenses" },
    { href: "#/income", label: "Income" },
    { href: "#/categories", label: "Categories" },
    { href: "#/budgets", label: "Budgets" },
    { href: "#/reports", label: "Reports" },
    { href: "#/profile", label: "Profile" },
    ...(user.role === ROLES.ADMIN
      ? [{ href: "#/admin", label: "Admin" }]
      : []),
  ];

  const handleNavClick = () => setMenuOpen(false);

  return (
    <Navbar
      expand="lg"
      className="bg-body-tertiary border-bottom sticky-top shadow-sm"
    >
      <Container>
        <Navbar.Brand href="#/" className="d-flex align-items-center gap-2 fw-bold">
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect width="28" height="28" rx="7" fill="var(--bs-primary)" />
            <text
              x="14"
              y="19"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="15"
              fontWeight="700"
              fontFamily="system-ui, sans-serif"
            >
              ₹
            </text>
          </svg>
          <span>Expense Tracker</span>
        </Navbar.Brand>

        <div className="d-flex align-items-center gap-2 d-lg-none">
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={onToggleTheme}
            aria-label="Toggle dark mode"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === "dark" ? "Light" : "Dark"}
          </Button>
          <Navbar.Toggle
            aria-controls="main-offcanvas-nav"
            onClick={() => setMenuOpen(true)}
          />
        </div>

        <Navbar.Offcanvas
          id="main-offcanvas-nav"
          aria-labelledby="main-offcanvas-label"
          placement="end"
          show={menuOpen}
          onHide={() => setMenuOpen(false)}
        >
          <Offcanvas.Header closeButton>
            <Offcanvas.Title id="main-offcanvas-label" className="d-flex align-items-center gap-2">
              <span>Menu ({user.name})</span>
              <Badge
                bg={user.role === ROLES.ADMIN ? "warning" : "info"}
                text="dark"
                className="text-uppercase"
              >
                {user.role}
              </Badge>
            </Offcanvas.Title>
          </Offcanvas.Header>
          <Offcanvas.Body>
            <Nav className="me-auto" activeKey={hash}>
              {links.map((l) => (
                <Nav.Link
                  key={l.href}
                  href={l.href}
                  active={hash === l.href}
                  onClick={handleNavClick}
                >
                  {l.label}
                </Nav.Link>
              ))}
            </Nav>
            <div className="d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center gap-2 mt-3 mt-lg-0">
              <span className="text-secondary small me-lg-2 d-none d-lg-inline-flex align-items-center gap-1">
                <span>Hi, <strong>{user.name}</strong></span>
                <Badge
                  bg={user.role === ROLES.ADMIN ? "warning" : "info"}
                  text="dark"
                  className="text-uppercase"
                >
                  {user.role}
                </Badge>
              </span>
              <Button
                variant="outline-secondary"
                size="sm"
                className="d-none d-lg-inline-block"
                onClick={onToggleTheme}
                aria-label="Toggle dark mode"
              >
                {theme === "dark" ? "Light Mode" : "Dark Mode"}
              </Button>
              <Button
                variant="outline-danger"
                size="sm"
                onClick={() => {
                  setMenuOpen(false);
                  onLogout();
                }}
              >
                Logout
              </Button>
            </div>
          </Offcanvas.Body>
        </Navbar.Offcanvas>
      </Container>
    </Navbar>
  );
}
