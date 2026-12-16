function Reports({ user }) {
  const { items: expenses, loading: expLoading } = useStore(
    KEYS.expenses,
    user.id
  );
  const { items: income, loading: incLoading } = useStore(KEYS.income, user.id);
  const { items: categories } = useStore(KEYS.categories, user.id);

  const loading = expLoading || incLoading;

  const [monthFilter, setMonthFilter] = useState("");
  const [periodMode, setPeriodMode] = useState("monthly");

  const categoriesById = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const scopedExpenses = useMemo(
    () =>
      monthFilter
        ? expenses.filter((e) => monthOf(e.date) === monthFilter)
        : expenses,
    [expenses, monthFilter]
  );

  const categoryData = useMemo(() => {
    const totals = {};
    scopedExpenses.forEach((e) => {
      const cat = categoriesById[e.categoryId];
      const key = cat ? cat.id : "uncategorized";
      totals[key] = (totals[key] || 0) + (Number(e.amount) || 0);
    });
    return Object.entries(totals)
      .map(([catId, value]) => {
        const cat = categoriesById[catId] || {
          name: "Uncategorized",
          color: "#7f8c8d",
        };
        return { label: cat.name, value, color: cat.color };
      })
      .sort((a, b) => b.value - a.value);
  }, [scopedExpenses, categoriesById]);

  const periodSeries = useMemo(() => {
    const map = {};
    const getKey = periodMode === "yearly" ? yearOf : monthOf;

    income.forEach((i) => {
      const k = getKey(i.date);
      if (!k) return;
      if (!map[k]) map[k] = { label: k, income: 0, expense: 0 };
      map[k].income += Number(i.amount) || 0;
    });

    expenses.forEach((e) => {
      const k = getKey(e.date);
      if (!k) return;
      if (!map[k]) map[k] = { label: k, income: 0, expense: 0 };
      map[k].expense += Number(e.amount) || 0;
    });

    return Object.keys(map)
      .sort()
      .map((k) => map[k]);
  }, [income, expenses, periodMode]);

  const handleExportCSV = () => {
    if (!scopedExpenses.length) return;
    const rows = [...scopedExpenses]
      .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
      .map((e) => ({
        Date: e.date,
        Category: categoriesById[e.categoryId]?.name || "Uncategorized",
        Method: e.method || "",
        Amount: Number(e.amount).toFixed(2),
        Description: e.note || "",
      }));
    exportCSV(
      rows,
      monthFilter ? `expenses-${monthFilter}.csv` : "expenses.csv"
    );
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Reports &amp; Summaries</h2>
          <p className="text-secondary small mb-0">
            Category charts, Income vs. Expense trends, and CSV export
          </p>
        </div>

        <Button
          variant="outline-primary"
          disabled={!scopedExpenses.length}
          onClick={handleExportCSV}
        >
          <i className="bi bi-download me-1" aria-hidden="true" />
          Export CSV
        </Button>
      </div>

      {loading ? (
        <Card className="et-card">
          <Card.Body className="text-center py-5">
            <Spinner animation="border" size="sm" className="me-2" />
            <span className="text-secondary">Loading reports...</span>
          </Card.Body>
        </Card>
      ) : (
        <Card className="et-card">
          <Card.Body>
            <Tabs defaultActiveKey="pie" id="reports-tabs" className="mb-3">
              <Tab eventKey="pie" title="Expenses by Category">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                  <div>
                    <span className="text-secondary small">
                      Total ({monthFilter || "All time"}):{" "}
                    </span>
                    <strong className="text-danger">
                      {inr.format(sum(scopedExpenses))}
                    </strong>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <Form.Control
                      type="month"
                      aria-label="Filter category chart by month"
                      value={monthFilter}
                      onChange={(e) => setMonthFilter(e.target.value)}
                      style={{ width: "auto" }}
                    />
                    {monthFilter && (
                      <Button
                        size="sm"
                        variant="outline-secondary"
                        onClick={() => setMonthFilter("")}
                      >
                        All Time
                      </Button>
                    )}
                  </div>
                </div>
                <PieChart data={categoryData} />
              </Tab>

              <Tab eventKey="comparison" title="Income vs. Expense">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                  <span className="text-secondary small">
                    {periodMode === "yearly" ? "Yearly" : "Monthly"} Income vs. Expense comparison
                  </span>
                  <div className="btn-group" role="group" aria-label="Summary period">
                    <Button
                      size="sm"
                      variant={
                        periodMode === "monthly" ? "primary" : "outline-secondary"
                      }
                      onClick={() => setPeriodMode("monthly")}
                    >
                      Monthly
                    </Button>
                    <Button
                      size="sm"
                      variant={
                        periodMode === "yearly" ? "primary" : "outline-secondary"
                      }
                      onClick={() => setPeriodMode("yearly")}
                    >
                      Yearly
                    </Button>
                  </div>
                </div>

                <BarChart series={periodSeries} />

                {periodSeries.length > 0 && (
                  <Table responsive hover size="sm" className="mt-4 mb-0">
                    <thead>
                      <tr>
                        <th>{periodMode === "yearly" ? "Year" : "Month"}</th>
                        <th className="text-end">Income</th>
                        <th className="text-end">Expenses</th>
                        <th className="text-end">Net Savings</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...periodSeries].reverse().map((row) => {
                        const net = row.income - row.expense;
                        return (
                          <tr key={row.label}>
                            <td className="fw-semibold">{row.label}</td>
                            <td className="text-end text-success">
                              +{inr.format(row.income)}
                            </td>
                            <td className="text-end text-danger">
                              -{inr.format(row.expense)}
                            </td>
                            <td
                              className={`text-end fw-semibold ${
                                net >= 0 ? "text-success" : "text-danger"
                              }`}
                            >
                              {inr.format(net)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                )}
              </Tab>
            </Tabs>
          </Card.Body>
        </Card>
      )}
    </div>
  );
}
