function Expenses({ user }) {
  const toast = useToast();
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
  const debouncedQ = useDebounce(filters.q, 400);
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

  const effectiveFilters = useMemo(
    () => ({ ...filters, q: debouncedQ }),
    [filters, debouncedQ]
  );

  const filtered = useMemo(
    () => applyFilters(expenses, effectiveFilters),
    [expenses, effectiveFilters]
  );

  const totalPages = pageCount(filtered);
  const visibleRows = useMemo(
    () => pageRows(filtered, Math.min(page, totalPages)),
    [filtered, page, totalPages]
  );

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
    try {
      if (editing) {
        update(editing.id, data);
        toast.success("Expense updated");
      } else {
        add(data);
        toast.success("Expense added");
      }
      setShowForm(false);
      setEditing(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleting) return;
    try {
      remove(deleting.id);
      toast.success("Expense deleted");
      setDeleting(null);
    } catch (err) {
      toast.error(err.message);
    }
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
            <strong>{inr.format(sum(filtered))}</strong>
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
        >
          + Add Expense
        </Button>
      </div>

      <Filters
        filters={filters}
        onChange={setFilters}
        categories={categories}
        onReset={() => setFilters(initialFilters)}
      />

      <ExpenseTable
        rows={visibleRows}
        categoriesById={categoriesById}
        loading={loading}
        page={Math.min(page, totalPages)}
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
