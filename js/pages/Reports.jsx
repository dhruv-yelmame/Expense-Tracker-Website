function Reports({ user }) {
  const toast = useToast();
  const { items: expenses, loading } = useStore(KEYS.expenses, user.id);
  const { items: categories } = useStore(KEYS.categories, user.id);
  const fileInputRef = useRef(null);

  const [monthFilter, setMonthFilter] = useState("");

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
      const key = e.categoryId || "uncategorized";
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

  const monthlyData = useMemo(() => {
    const totals = {};
    expenses.forEach((e) => {
      const m = monthOf(e.date);
      if (m) totals[m] = (totals[m] || 0) + (Number(e.amount) || 0);
    });
    return Object.keys(totals)
      .sort()
      .map((m) => ({ label: m, value: totals[m] }));
  }, [expenses]);

  const handleExportCSV = () => {
    if (!scopedExpenses.length) {
      toast.error("No expenses to export");
      return;
    }
    const rows = [...scopedExpenses]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((e) => ({
        Date: e.date,
        Category: categoriesById[e.categoryId]?.name || "Uncategorized",
        Method: e.method || "",
        Amount: Number(e.amount).toFixed(2),
        Note: e.note || "",
      }));
    exportCSV(
      rows,
      monthFilter ? `expenses-${monthFilter}.csv` : "expenses.csv"
    );
    toast.success("CSV exported");
  };

  const handleBackup = () => {
    try {
      backupJSON();
      toast.success("JSON backup downloaded");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRestoreFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        restoreJSON(reader.result);
      } catch (err) {
        toast.error(err.message || "Invalid JSON backup file");
      }
    };
    reader.onerror = () => toast.error("Could not read file");
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Reports &amp; Backup</h2>
          <p className="text-secondary small mb-0">
            Visual breakdown, CSV export, and JSON backup/restore
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Button variant="outline-primary" onClick={handleExportCSV}>
            Export CSV
          </Button>
          <Button variant="outline-success" onClick={handleBackup}>
            Backup JSON
          </Button>
          <Button
            variant="outline-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            Restore JSON
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="d-none"
            onChange={handleRestoreFile}
          />
        </div>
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
              <Tab eventKey="pie" title="By Category">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                  <div>
                    <span className="text-secondary small">
                      Total ({monthFilter || "All time"}):{" "}
                    </span>
                    <strong>{inr.format(sum(scopedExpenses))}</strong>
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

              <Tab eventKey="bar" title="By Month">
                <div className="mb-2 text-secondary small">
                  Monthly spending across all recorded months
                </div>
                <BarChart data={monthlyData} />
              </Tab>
            </Tabs>
          </Card.Body>
        </Card>
      )}
    </div>
  );
}
