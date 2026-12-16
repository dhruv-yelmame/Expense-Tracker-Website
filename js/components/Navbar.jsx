function AppNavbar({ user, hash, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const authLinks = [
    { href: "#/", label: "Dashboard", icon: "bi-speedometer2" },
    { href: "#/transactions", label: "Transactions", icon: "bi-arrow-left-right" },
    { href: "#/expenses", label: "Expenses", icon: "bi-receipt" },
    { href: "#/income", label: "Income", icon: "bi-cash-stack" },
    { href: "#/categories", label: "Categories", icon: "bi-tags" },
    { href: "#/budgets", label: "Budgets", icon: "bi-piggy-bank" },
    { href: "#/reports", label: "Reports", icon: "bi-bar-chart-line" },
    { href: "#/profile", label: "Profile", icon: "bi-person-circle" },
  ];

  const publicLinks = [
    { href: "#/", label: "Home", icon: "bi-house" },
    { href: "#/login", label: "Login", icon: "bi-box-arrow-in-right" },
    { href: "#/register", label: "Register", icon: "bi-person-plus" },
  ];

  const links = user ? authLinks : publicLinks;
  const handleNavClick = () => setMenuOpen(false);

  return (
    <Navbar
      expand="xl"
      className="bg-white border-bottom sticky-top shadow-sm py-2"
    >
      <Container fluid="xxl" className="px-3 px-xl-4">
        <Navbar.Brand
          href="#/"
          className="d-flex align-items-center gap-2 fw-bold text-nowrap me-3"
        >
          <span className="et-brand-icon bg-primary text-white d-inline-flex align-items-center justify-content-center rounded-3">
            ₹
          </span>
          <span className="tracking-tight">Expense Tracker</span>
        </Navbar.Brand>

        <Navbar.Toggle
          aria-controls="main-offcanvas-nav"
          onClick={() => setMenuOpen(true)}
        />

        <Navbar.Offcanvas
          id="main-offcanvas-nav"
          aria-labelledby="main-offcanvas-label"
          placement="end"
          show={menuOpen}
          onHide={() => setMenuOpen(false)}
        >
          <Offcanvas.Header closeButton className="border-bottom">
            <Offcanvas.Title id="main-offcanvas-label" className="fw-semibold">
              Menu
            </Offcanvas.Title>
          </Offcanvas.Header>
          <Offcanvas.Body>
            <Nav className="me-auto gap-1" activeKey={hash}>
              {links.map((l) => (
                <Nav.Link
                  key={l.href}
                  href={l.href}
                  active={hash === l.href}
                  onClick={handleNavClick}
                  className={`d-flex align-items-center gap-2 text-nowrap rounded-pill px-3 py-1 ${
                    hash === l.href
                      ? "bg-primary-subtle text-primary fw-semibold"
                      : "text-secondary-emphasis"
                  }`}
                >
                  <i className={`bi ${l.icon}`} aria-hidden="true" />
                  <span>{l.label}</span>
                </Nav.Link>
              ))}
            </Nav>
            {user && (
              <div className="d-flex flex-column flex-xl-row align-items-stretch align-items-xl-center gap-2 mt-3 mt-xl-0 flex-shrink-0">
                <Button
                  variant="outline-danger"
                  size="sm"
                  className="d-inline-flex align-items-center justify-content-center gap-1 rounded-pill px-3 text-nowrap"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                >
                  <i className="bi bi-box-arrow-right" aria-hidden="true" />
                  <span>Logout</span>
                </Button>
              </div>
            )}
          </Offcanvas.Body>
        </Navbar.Offcanvas>
      </Container>
    </Navbar>
  );
}
