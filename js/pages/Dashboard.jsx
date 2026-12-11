function Dashboard({ user }) {
  const toast = useToast();
  const { items: expenses, loading: expLoading, add: addExpense } = useStore(
    KEYS.expenses,
    user.id
  );
  const { items: income, loading: incLoading } = useStore(KEYS.income, user.id);
  const { items: categories } = useStore(KEYS.categories, user.id);
  const { items: budgets } = useStore(KEYS.budgets, user.id);

  const [showAdd, setShowAdd] = useState(false);

  const loading = expLoading || incLoading;

  const categoriesById = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const totalIncome = useMemo(() => sum(income), [income]);
  const totalExpense = useMemo(() => sum(expenses), [expenses]);
  const balance = totalIncome - totalExpense;
  const currentMonthKey = thisMonth();
  const monthSpend = useMemo(
    () => sum(expenses.filter((e) => monthOf(e.date) === currentMonthKey)),
    [expenses, currentMonthKey]
  );

  const recent = useMemo(
    () =>
      [...expenses]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5),
    [expenses]
  );

  const budgetAlerts = useMemo(() => {
    const monthBudgets = budgets.filter((b) => b.month === currentMonthKey);
    return monthBudgets
      .map((b) => {
        const spent = sum(
          expenses.filter(
            (e) =>
              monthOf(e.date) === currentMonthKey &&
              e.categoryId === b.categoryId
          )
        );
        const status = budgetStatus(spent, Number(b.limit));
        return {
          ...b,
          spent,
          ...status,
          category: categoriesById[b.categoryId]?.name || "Category",
        };
      })
      .filter((b) => b.pct >= 80)
      .sort((a, b) => b.pct - a.pct);
  }, [budgets, expenses, categoriesById, currentMonthKey]);

  const handleQuickAdd = (data) => {
    try {
      addExpense(data);
      setShowAdd(false);
      toast.success("Expense added");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="fw-bold mb-0">Dashboard</h2>
          <p className="text-secondary small mb-0">
            Overview for {currentMonthKey}
          </p>
        </div>
        <Button variant="primary" onClick={() => setShowAdd(true)}>
          + Quick Add Expense
        </Button>
      </div>

      <Row className="g-3 mb-4">
        <Col xs={12} sm={6} lg={3}>
          <SummaryCard
            title="Total Income"
            value={inr.format(totalIncome)}
            subtitle="All Time"
            variant="success"
            loading={loading}
          />
        </Col>
        <Col xs={12} sm={6} lg={3}>
          <SummaryCard
            title="Total Expense"
            value={inr.format(totalExpense)}
            subtitle="All Time"
            variant="danger"
            loading={loading}
          />
        </Col>
        <Col xs={12} sm={6} lg={3}>
          <SummaryCard
            title="Balance"
            value={inr.format(balance)}
            subtitle="Net"
            variant={balance >= 0 ? "primary" : "danger"}
            loading={loading}
          />
        </Col>
        <Col xs={12} sm={6} lg={3}>
          <SummaryCard
            title="This Month"
            value={inr.format(monthSpend)}
            subtitle={currentMonthKey}
            variant="warning"
            loading={loading}
          />
        </Col>
      </Row>

      {budgetAlerts.length > 0 && (
        <Card className="et-card mb-4">
          <Card.Header className="d-flex justify-content-between align-items-center">
            <span className="fw-semibold">Budget Alerts ({currentMonthKey})</span>
            <a href="#/budgets" className="small text-decoration-none">
              Manage Budgets
            </a>
          </Card.Header>
          <Card.Body>
            <Row className="g-3">
              {budgetAlerts.map((b) => (
                <Col xs={12} md={6} key={b.id}>
                  <div className="d-flex justify-content-between small mb-1">
                    <strong>{b.category}</strong>
                    <span>
                      {inr.format(b.spent)} / {inr.format(b.limit)}
                    </span>
                  </div>
                  <ProgressBar
                    now={Math.min(b.pct, 100)}
                    variant={b.variant}
                    label={`${b.pct}%`}
                  />
                </Col>
              ))}
            </Row>
          </Card.Body>
        </Card>
      )}

      <div className="d-flex justify-content-between align-items-center mb-2">
        <h5 className="fw-semibold mb-0">Recent Transactions</h5>
        <a href="#/expenses" className="small text-decoration-none">
          View all expenses
        </a>
      </div>
      <ExpenseTable
        rows={recent}
        categoriesById={categoriesById}
        loading={loading}
        page={1}
        totalPages={1}
      />

      <ExpenseForm
        show={showAdd}
        onHide={() => setShowAdd(false)}
        onSave={handleQuickAdd}
        categories={categories}
      />
    </div>
  );
}
