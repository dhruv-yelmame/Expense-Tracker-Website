function Transactions({ user }) {
  const expenseStore = useStore(KEYS.expenses, user.id);
  const incomeStore = useStore(KEYS.income, user.id);
  const { items: categories } = useStore(KEYS.categories, user.id);

  const loading = expenseStore.loading || incomeStore.loading;

  const initialFilters = {
    q: "",
    type: "",
    from: "",
    to: "",
    categoryId: "",
    sort: "date",
  };

  const [filters, setFilters] = useState(initialFilters);
  const debouncedQ = useDebounce(filters.q, 250);
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const categoriesById = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const allTransactions = useMemo(() => {
    const expRows = expenseStore.items.map((e) => ({
      ...e,
      type: "expense",
    }));
    const incRows = incomeStore.items.map((i) => ({
      ...i,
      type: "income",
    }));
    return [...expRows, ...incRows];
  }, [expenseStore.items, incomeStore.items]);

  const effectiveFilters = useMemo(
    () => ({ ...filters, q: debouncedQ }),
    [filters, debouncedQ]
  );

  const filtered = useMemo(
    () => applyFilters(allTransactions, effectiveFilters, categoriesById),
    [allTransactions, effectiveFilters, categoriesById]
  );

  const filteredIncome = useMemo(
    () => sum(filtered.filter((r) => r.type === "income")),
    [filtered]
  );
  const filteredExpense = useMemo(
    () => sum(filtered.filter((r) => r.type === "expense")),
    [filtered]
  );

  const totalPages = pageCount(filtered);
  const currentPage = Math.min(page, totalPages);
  const visibleRows = useMemo(
    () => pageRows(filtered, currentPage),
    [filtered, currentPage]
  );

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  useEffect(() => {
    setPage(1);
  }, [
    debouncedQ,
    filters.type,
    filters.from,
    filters.to,
    filters.categoryId,
    filters.sort,
  ]);

  const handleSave = (txType, payload) => {
    const store = txType === "income" ? incomeStore : expenseStore;
    if (editing) {
      store.update(editing.id, payload);
    } else {
      store.add(payload);
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleConfirmDelete = () => {
    if (!deleting) return;
    const store = deleting.type === "income" ? incomeStore : expenseStore;
    store.remove(deleting.id);
    setDeleting(null);
  };

  const handleExportCSV = () => {
    if (!filtered.length) return;
    const rows = filtered.map((r) => ({
      Date: r.date,
      Type: r.type === "income" ? "Income" : "Expense",
      Category:
        categoriesById[r.categoryId]?.name ||
        (!r.categoryId ? r.source : "") ||
        "Uncategorized",
      Method: r.type === "income" ? "-" : r.method || "",
      Amount: Number(r.amount).toFixed(2),
      Description: r.note || r.source || "",
    }));
    exportCSV(rows, `transactions-${todayISO()}.csv`);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Transactions</h2>
          <p className="text-secondary small mb-0">
            Showing {filtered.length} of {allTransactions.length} transactions &bull;{" "}
            <span className="text-success fw-semibold">
              +{inr.format(filteredIncome)}
            </span>{" "}
            /{" "}
            <span className="text-danger fw-semibold">
              -{inr.format(filteredExpense)}
            </span>
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Button variant="outline-secondary" href="#/categories">
            <i className="bi bi-tags me-1" aria-hidden="true" />
            Categories
          </Button>
          <Button
            variant="outline-secondary"
            disabled={!filtered.length}
            onClick={handleExportCSV}
          >
            <i className="bi bi-download me-1" aria-hidden="true" />
            Export CSV
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
          >
            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
            Add Transaction
          </Button>
        </div>
      </div>

      <Filters
        filters={filters}
        onChange={setFilters}
        categories={categories}
        onReset={() => setFilters(initialFilters)}
        showTypeFilter
      />

      {loading ? (
        <Card className="et-card">
          <Card.Body className="text-center py-5">
            <Spinner animation="border" size="sm" className="me-2" />
            <span className="text-secondary">Loading transactions...</span>
          </Card.Body>
        </Card>
      ) : !visibleRows.length ? (
        <Card className="et-card">
          <Card.Body className="text-center py-5 text-secondary">
            {allTransactions.length === 0
              ? "No transactions yet. Add your first income or expense!"
              : "No matching transactions found"}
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
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((r) => {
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
                      {!isIncome && r.method && (
                        <small className="text-secondary d-block">
                          via {r.method}
                        </small>
                      )}
                    </td>
                    <td
                      className={`text-end fw-semibold text-nowrap ${
                        isIncome ? "text-success" : "text-danger"
                      }`}
                    >
                      {isIncome ? "+" : "-"}
                      {inr.format(Number(r.amount) || 0)}
                    </td>
                    <td className="text-end text-nowrap">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => {
                          setEditing(r);
                          setShowForm(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => setDeleting(r)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>

          {totalPages > 1 && (
            <Card.Footer className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <small className="text-secondary">
                Page {currentPage} of {totalPages}
              </small>
              <Pagination size="sm" className="mb-0">
                <Pagination.Prev
                  disabled={currentPage <= 1}
                  onClick={() => setPage(currentPage - 1)}
                />
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <Pagination.Item
                    key={p}
                    active={p === currentPage}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </Pagination.Item>
                ))}
                <Pagination.Next
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage(currentPage + 1)}
                />
              </Pagination>
            </Card.Footer>
          )}
        </Card>
      )}

      <TransactionForm
        show={showForm}
        onHide={() => {
          setShowForm(false);
          setEditing(null);
        }}
        onSave={handleSave}
        initial={editing}
        categories={categories}
      />

      <ConfirmModal
        show={!!deleting}
        title="Delete Transaction"
        message={
          deleting
            ? `Delete ${deleting.type} of ${inr.format(Number(deleting.amount) || 0)} on ${deleting.date}?`
            : ""
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
