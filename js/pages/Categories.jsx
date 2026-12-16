function Categories({ user }) {
  const {
    items: categories,
    loading,
    add,
    update,
    remove,
  } = useStore(KEYS.categories, user.id);
  const { items: expenses } = useStore(KEYS.expenses, user.id);
  const { items: income } = useStore(KEYS.income, user.id);
  const { items: budgets } = useStore(KEYS.budgets, user.id);

  const [typeFilter, setTypeFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState({ name: "", type: "expense", color: "#3498db" });
  const [errors, setErrors] = useState({});

  const counts = useMemo(() => {
    const map = {};
    expenses.forEach((e) => {
      map[e.categoryId] = (map[e.categoryId] || 0) + 1;
    });
    income.forEach((i) => {
      if (i.categoryId) {
        map[i.categoryId] = (map[i.categoryId] || 0) + 1;
      }
    });
    return map;
  }, [expenses, income]);

  const budgetCounts = useMemo(() => {
    const map = {};
    budgets.forEach((b) => {
      if (b.categoryId) {
        map[b.categoryId] = (map[b.categoryId] || 0) + 1;
      }
    });
    return map;
  }, [budgets]);

  const editingInUse = Boolean(
    editing && ((counts[editing.id] || 0) > 0 || (budgetCounts[editing.id] || 0) > 0)
  );

  const visibleCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories
      .filter((c) => typeFilter === "all" || categoryType(c) === typeFilter)
      .filter((c) => !q || c.name.toLowerCase().includes(q));
  }, [categories, typeFilter, search]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: "",
      type: typeFilter === "income" ? "income" : "expense",
      color: typeFilter === "income" ? "#198754" : "#3498db",
    });
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      type: categoryType(cat),
      color: cat.color || "#3498db",
    });
    setErrors({});
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateCategory(form, categories, editing?.id);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    const payload = {
      name: form.name.trim(),
      type: form.type === "income" ? "income" : "expense",
      color: form.color,
    };
    if (editing) {
      update(editing.id, payload);
    } else {
      add(payload);
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleConfirmDelete = () => {
    if (!deleting) return;
    remove(deleting.id);
    setDeleting(null);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Categories</h2>
          <p className="text-secondary small mb-0">
            Manage both income and expense categories with color badges
          </p>
        </div>
        <Button variant="primary" onClick={openAdd}>
          <i className="bi bi-plus-lg me-1" aria-hidden="true" />
          Add Category
        </Button>
      </div>

      <Card className="et-card mb-3">
        <Card.Body className="p-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div className="btn-group" role="group" aria-label="Filter categories by type">
            <Button
              variant={typeFilter === "all" ? "primary" : "outline-secondary"}
              size="sm"
              onClick={() => setTypeFilter("all")}
            >
              All ({categories.length})
            </Button>
            <Button
              variant={typeFilter === "expense" ? "danger" : "outline-secondary"}
              size="sm"
              onClick={() => setTypeFilter("expense")}
            >
              Expense ({categories.filter((c) => categoryType(c) === "expense").length})
            </Button>
            <Button
              variant={typeFilter === "income" ? "success" : "outline-secondary"}
              size="sm"
              onClick={() => setTypeFilter("income")}
            >
              Income ({categories.filter((c) => categoryType(c) === "income").length})
            </Button>
          </div>

          <InputGroup style={{ maxWidth: 300 }}>
            <InputGroup.Text className="bg-transparent">
              <i className="bi bi-search text-secondary" aria-hidden="true" />
            </InputGroup.Text>
            <Form.Control
              type="text"
              size="sm"
              aria-label="Search categories"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <Button
                variant="outline-secondary"
                size="sm"
                type="button"
                aria-label="Clear category search"
                onClick={() => setSearch("")}
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </Button>
            )}
          </InputGroup>
        </Card.Body>
      </Card>

      {loading ? (
        <Card className="et-card">
          <Card.Body className="text-center py-5">
            <Spinner animation="border" size="sm" className="me-2" />
            <span className="text-secondary">Loading categories...</span>
          </Card.Body>
        </Card>
      ) : !visibleCategories.length ? (
        <Card className="et-card">
          <Card.Body className="text-center py-5 text-secondary">
            {categories.length === 0
              ? "No categories yet. Add your first one"
              : "No matching categories found"}
          </Card.Body>
        </Card>
      ) : (
        <Card className="et-card">
          <Table responsive hover className="align-middle mb-0">
            <thead>
              <tr>
                <th>Category</th>
                <th>Type</th>
                <th>Color</th>
                <th>Transactions</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleCategories.map((c) => {
                const cType = categoryType(c);
                return (
                  <tr key={c.id}>
                    <td>
                      <Badge
                        bg="secondary-subtle"
                        text="body"
                        className="border d-inline-flex align-items-center gap-2 fw-semibold px-3 py-2"
                      >
                        <span
                          className="et-color-dot"
                          style={{ backgroundColor: c.color }}
                        />
                        {c.name}
                      </Badge>
                    </td>
                    <td>
                      <Badge
                        bg={cType === "income" ? "success" : "danger"}
                        className="text-uppercase"
                      >
                        {cType}
                      </Badge>
                    </td>
                    <td className="font-monospace small">{c.color}</td>
                    <td>{counts[c.id] || 0}</td>
                    <td className="text-end text-nowrap">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => openEdit(c)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => setDeleting(c)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Card>
      )}

      <Modal show={showForm} onHide={() => setShowForm(false)} centered>
        <Form onSubmit={handleSubmit} noValidate>
          <Modal.Header closeButton>
            <Modal.Title>
              {editing ? "Edit Category" : "Add Category"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3" controlId="cat-type">
              <Form.Label>Category Type</Form.Label>
              <Form.Select
                value={form.type}
                disabled={editingInUse}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </Form.Select>
              {editingInUse && (
                <Form.Text className="text-secondary">
                  Type cannot be changed while used by existing transactions or budgets.
                </Form.Text>
              )}
            </Form.Group>

            <Form.Group className="mb-3" controlId="cat-name">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g. Groceries, Salary, Subscriptions"
                value={form.name}
                isInvalid={!!errors.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: "" });
                }}
                autoFocus
              />
              <Form.Control.Feedback type="invalid">
                {errors.name}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group controlId="cat-color">
              <Form.Label>Badge Color</Form.Label>
              <div className="d-flex align-items-center gap-3">
                <Form.Control
                  type="color"
                  value={form.color}
                  isInvalid={!!errors.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  style={{ width: 60, height: 38, padding: 2 }}
                />
                <span className="font-monospace small text-secondary">
                  {form.color}
                </span>
              </div>
              <Form.Control.Feedback type="invalid">
                {errors.color}
              </Form.Control.Feedback>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editing ? "Save Changes" : "Add Category"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal
        show={!!deleting}
        title="Delete Category"
        message={
          deleting
            ? `Delete category "${deleting.name}"?${
                counts[deleting.id] || budgetCounts[deleting.id]
                  ? ` (${counts[deleting.id] || 0} transaction(s) and ${budgetCounts[deleting.id] || 0} budget(s) will show as Uncategorized.)`
                  : ""
              }`
            : ""
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
