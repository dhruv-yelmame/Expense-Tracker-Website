function Expenses({ user }) {
  const {
    items: expenses,
    loading,
    add,
    update,
    remove,
  } = useStore(KEYS.expenses, user.id);
  const { items: categories } = useStore(KEYS.categories, user.id);

  const initialFilters = {
    q: "",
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

  const expenseCategories = useMemo(
    () => categories.filter((c) => categoryType(c) === "expense"),
    [categories]
  );

  const categoriesById = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const effectiveFilters = useMemo(
    () => ({ ...filters, q: debouncedQ }),
    [filters, debouncedQ]
  );

  const filtered = useMemo(
    () => applyFilters(expenses, effectiveFilters, categoriesById),
    [expenses, effectiveFilters, categoriesById]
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
    filters.from,
    filters.to,
    filters.categoryId,
    filters.sort,
  ]);

  const handleSave = (data) => {
    if (editing) {
      update(editing.id, data);
    } else {
      add(data);
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleConfirmDelete = () => {
    if (!deleting) return;
    remove(deleting.id);
    setDeleting(null);
  };

  const handleExportCSV = () => {
    if (!filtered.length) return;
    const rows = filtered.map((e) => ({
      Date: e.date,
      Category: categoriesById[e.categoryId]?.name || "Uncategorized",
      Method: e.method || "",
      Amount: Number(e.amount).toFixed(2),
      Description: e.note || "",
    }));
    exportCSV(rows, `expenses-${todayISO()}.csv`);
  };

  const emptyMessage =
    expenses.length === 0
      ? "No expenses yet. Add your first one"
      : "No matching expenses found";

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Expenses</h2>
          <p className="text-secondary small mb-0">
            Showing {filtered.length} of {expenses.length} entries &bull; Total:{" "}
            <strong className="text-danger">{inr.format(sum(filtered))}</strong>
          </p>
        </div>
        <div className="d-flex gap-2">
          <Button
            variant="outline-secondary"
            disabled={!filtered.length}
            onClick={handleExportCSV}
          >
            <i className="bi bi-download me-1" aria-hidden="true" />
            Export CSV
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
          >
            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
            Add Expense
          </Button>
        </div>
      </div>

      <Filters
        filters={filters}
        onChange={setFilters}
        categories={expenseCategories}
        onReset={() => setFilters(initialFilters)}
      />

      <ExpenseTable
        rows={visibleRows}
        categoriesById={categoriesById}
        loading={loading}
        page={currentPage}
        totalPages={totalPages}
        onPageChange={setPage}
        onEdit={(row) => {
          setEditing(row);
          setShowForm(true);
        }}
        onDelete={(row) => setDeleting(row)}
        emptyMessage={emptyMessage}
      />

      <ExpenseForm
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
        title="Delete Expense"
        message={
          deleting
            ? `Delete expense of ${inr.format(deleting.amount)} on ${deleting.date}?`
            : ""
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
