function Dashboard({ user }) {
  const expenseStore = useStore(KEYS.expenses, user.id);
  const incomeStore = useStore(KEYS.income, user.id);
  const { items: categories } = useStore(KEYS.categories, user.id);
  const { items: budgets } = useStore(KEYS.budgets, user.id);

  const [showAdd, setShowAdd] = useState(false);

  const expenses = expenseStore.items;
  const income = incomeStore.items;
  const loading = expenseStore.loading || incomeStore.loading;

  const categoriesById = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const currentMonthKey = thisMonth();
  const currentYearKey = thisYear();

  const totalIncome = useMemo(() => sum(income), [income]);
  const totalExpense = useMemo(() => sum(expenses), [expenses]);
  const balance = totalIncome - totalExpense;

  const monthIncome = useMemo(
    () => sum(income.filter((i) => monthOf(i.date) === currentMonthKey)),
    [income, currentMonthKey]
  );
  const monthExpense = useMemo(
    () => sum(expenses.filter((e) => monthOf(e.date) === currentMonthKey)),
    [expenses, currentMonthKey]
  );
  const monthSavings = monthIncome - monthExpense;

  const yearIncome = useMemo(
    () => sum(income.filter((i) => yearOf(i.date) === currentYearKey)),
    [income, currentYearKey]
  );
  const yearExpense = useMemo(
    () => sum(expenses.filter((e) => yearOf(e.date) === currentYearKey)),
    [expenses, currentYearKey]
  );
  const yearSavings = yearIncome - yearExpense;

  const monthlySavingsRate =
    monthIncome > 0 ? Math.round((monthSavings / monthIncome) * 100) : 0;
  const monthlySavingsSubtitle =
    monthIncome > 0
      ? `${monthlySavingsRate}% saved`
      : monthExpense > 0
        ? "No income this month"
        : "0% saved";

  const recentTransactions = useMemo(() => {
    const combined = [
      ...expenses.map((e) => ({ ...e, type: "expense" })),
      ...income.map((i) => ({ ...i, type: "income" })),
    ];
    return combined
      .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
      .slice(0, 5);
  }, [expenses, income]);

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

  const handleQuickAdd = (txType, payload) => {
    const store = txType === "income" ? incomeStore : expenseStore;
    store.add(payload);
    setShowAdd(false);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="fw-bold mb-0">Dashboard</h2>
          <p className="text-secondary small mb-0">
            Financial overview for {currentMonthKey} &amp; {currentYearKey}
          </p>
        </div>
        <Button variant="primary" onClick={() => setShowAdd(true)}>
          <i className="bi bi-plus-lg me-1" aria-hidden="true" />
          Add Transaction
        </Button>
      </div>

      <Row className="g-3 mb-4">
        <Col xs={12} sm={6} lg={3}>
          <SummaryCard
            title="Total Balance"
            value={inr.format(balance)}
            subtitle="Net"
            variant={balance >= 0 ? "primary" : "danger"}
            icon="bi-wallet2"
            loading={loading}
          />
        </Col>
        <Col xs={12} sm={6} lg={3}>
          <SummaryCard
            title="Total Income"
            value={inr.format(totalIncome)}
            subtitle="All Time"
            variant="success"
            icon="bi-arrow-down-circle"
            loading={loading}
          />
        </Col>
        <Col xs={12} sm={6} lg={3}>
          <SummaryCard
            title="Total Expenses"
            value={inr.format(totalExpense)}
            subtitle="All Time"
            variant="danger"
            icon="bi-arrow-up-circle"
            loading={loading}
          />
        </Col>
        <Col xs={12} sm={6} lg={3}>
          <SummaryCard
            title="Monthly Savings"
            value={inr.format(monthSavings)}
            subtitle={monthlySavingsSubtitle}
            variant={monthSavings >= 0 ? "success" : "warning"}
            icon="bi-piggy-bank"
            loading={loading}
          />
        </Col>
      </Row>

      <Row className="g-3 mb-4">
        <Col xs={12} md={6}>
          <Card className="et-card h-100">
            <Card.Header className="fw-semibold d-flex justify-content-between align-items-center">
              <span>
                <i className="bi bi-calendar-month me-2" aria-hidden="true" />
                Monthly Summary ({currentMonthKey})
              </span>
              <a href="#/reports" className="small text-decoration-none">
                Reports
              </a>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between py-1">
                <span className="text-secondary">Income</span>
                <strong className="text-success">+{inr.format(monthIncome)}</strong>
              </div>
              <div className="d-flex justify-content-between py-1">
                <span className="text-secondary">Expenses</span>
                <strong className="text-danger">-{inr.format(monthExpense)}</strong>
              </div>
              <hr className="my-2" />
              <div className="d-flex justify-content-between">
                <span className="fw-semibold">Net Savings</span>
                <strong className={monthSavings >= 0 ? "text-success" : "text-danger"}>
                  {inr.format(monthSavings)}
                </strong>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} md={6}>
          <Card className="et-card h-100">
            <Card.Header className="fw-semibold d-flex justify-content-between align-items-center">
              <span>
                <i className="bi bi-calendar3 me-2" aria-hidden="true" />
                Yearly Summary ({currentYearKey})
              </span>
              <a href="#/reports" className="small text-decoration-none">
                Reports
              </a>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between py-1">
                <span className="text-secondary">Income</span>
                <strong className="text-success">+{inr.format(yearIncome)}</strong>
              </div>
              <div className="d-flex justify-content-between py-1">
                <span className="text-secondary">Expenses</span>
                <strong className="text-danger">-{inr.format(yearExpense)}</strong>
              </div>
              <hr className="my-2" />
              <div className="d-flex justify-content-between">
                <span className="fw-semibold">Net Savings</span>
                <strong className={yearSavings >= 0 ? "text-success" : "text-danger"}>
                  {inr.format(yearSavings)}
                </strong>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {budgetAlerts.length > 0 && (
        <Card className="et-card mb-4">
          <Card.Header className="d-flex justify-content-between align-items-center">
            <span className="fw-semibold">
              <i className="bi bi-exclamation-triangle-fill text-warning me-2" aria-hidden="true" />
              Overspending Warnings ({currentMonthKey})
            </span>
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
        <h5 className="fw-semibold mb-0">Recent Transaction History</h5>
        <a href="#/transactions" className="small text-decoration-none">
          View all transactions
        </a>
      </div>

      {loading ? (
        <Card className="et-card">
          <Card.Body className="text-center py-4">
            <Spinner animation="border" size="sm" className="me-2" />
            <span className="text-secondary">Loading recent transactions...</span>
          </Card.Body>
        </Card>
      ) : !recentTransactions.length ? (
        <Card className="et-card">
          <Card.Body className="text-center py-4 text-secondary">
            No transactions yet. Click <strong>Add Transaction</strong> to get started!
          </Card.Body>
        </Card>
      ) : (
        <Card className="et-card">
          <Table responsive hover className="align-middle mb-0">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Description</th>
                <th className="text-end">Amount</th>
              </tr>
            </thead>
            <tbody>
              {recentTransactions.map((r) => {
                const isIncome = r.type === "income";
                const cat = categoriesById[r.categoryId];
                const catName =
                  cat?.name || (!r.categoryId ? r.source : "") || "Uncategorized";
                const catColor =
                  cat?.color || (isIncome ? "#198754" : "#7f8c8d");
                return (
                  <tr key={`${r.type}-${r.id}`}>
                    <td className="text-nowrap">{r.date}</td>
                    <td>
                      <Badge
                        bg={isIncome ? "success" : "danger"}
                        className="text-uppercase"
                      >
                        {r.type}
                      </Badge>
                    </td>
                    <td>
                      <Badge
                        bg="secondary-subtle"
                        text="body"
                        className="border d-inline-flex align-items-center gap-2 fw-normal px-2 py-1"
                      >
                        <span
                          className="et-color-dot"
                          style={{ backgroundColor: catColor }}
                        />
                        {catName}
                      </Badge>
                    </td>
                    <td className="text-break" style={{ maxWidth: 260 }}>
                      {r.note || r.source || <span className="text-secondary">—</span>}
                    </td>
                    <td
                      className={`text-end fw-semibold text-nowrap ${
                        isIncome ? "text-success" : "text-danger"
                      }`}
                    >
                      {isIncome ? "+" : "-"}
                      {inr.format(Number(r.amount) || 0)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Card>
      )}

      <TransactionForm
        show={showAdd}
        onHide={() => setShowAdd(false)}
        onSave={handleQuickAdd}
        categories={categories}
      />
    </div>
  );
}
