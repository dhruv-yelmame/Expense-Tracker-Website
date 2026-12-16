function Home() {
  return (
    <div className="py-3 py-md-4">
      <Card className="et-hero-card shadow-sm p-4 p-md-5 text-center mb-4">
        <Card.Body>
          <Badge bg="primary-subtle" text="primary" className="px-3 py-2 rounded-pill mb-3">
            <i className="bi bi-wallet2 me-1" aria-hidden="true" />
            Personal Finance Made Simple
          </Badge>
          <h1 className="display-5 fw-bold mb-3">
            Take Control of Your Daily Expenses
          </h1>
          <p className="lead text-secondary mx-auto mb-4" style={{ maxWidth: 620 }}>
            Record your income and expenses, stay within monthly category
            budgets, and monitor your savings with clear charts and CSV export.
          </p>
          <div className="d-flex justify-content-center flex-wrap gap-2">
            <Button
              href="#/register"
              variant="primary"
              size="lg"
              className="rounded-pill px-4"
            >
              <i className="bi bi-person-plus me-2" aria-hidden="true" />
              Get Started Free
            </Button>
            <Button
              href="#/login"
              variant="outline-primary"
              size="lg"
              className="rounded-pill px-4"
            >
              <i className="bi bi-box-arrow-in-right me-2" aria-hidden="true" />
              Login
            </Button>
          </div>
        </Card.Body>
      </Card>

      <Row className="g-3">
        <Col xs={12} md={4}>
          <Card className="et-card h-100 p-2">
            <Card.Body>
              <span className="et-icon-circle bg-success-subtle text-success mb-3">
                <i className="bi bi-cash-stack" aria-hidden="true" />
              </span>
              <h5 className="fw-semibold">Income &amp; Expenses</h5>
              <p className="text-secondary small mb-0">
                Add, edit, search, filter, and sort all your transactions in one
                organized dashboard.
              </p>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={4}>
          <Card className="et-card h-100 p-2">
            <Card.Body>
              <span className="et-icon-circle bg-warning-subtle text-warning mb-3">
                <i className="bi bi-piggy-bank" aria-hidden="true" />
              </span>
              <h5 className="fw-semibold">Smart Monthly Budgets</h5>
              <p className="text-secondary small mb-0">
                Set spending limits per category with automatic 80% warnings and
                overspending alerts.
              </p>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={4}>
          <Card className="et-card h-100 p-2">
            <Card.Body>
              <span className="et-icon-circle bg-primary-subtle text-primary mb-3">
                <i className="bi bi-bar-chart-line" aria-hidden="true" />
              </span>
              <h5 className="fw-semibold">Visual Reports &amp; CSV</h5>
              <p className="text-secondary small mb-0">
                Compare monthly and yearly Income vs. Expenses and export clean
                spreadsheets anytime.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
