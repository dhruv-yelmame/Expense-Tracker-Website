function Categories({ user }) {
  const toast = useToast();
  const {
    items: categories,
    loading,
    add,
    update,
    remove,
  } = useStore(KEYS.categories, user.id);
  const { items: expenses } = useStore(KEYS.expenses, user.id);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState({ name: "", color: "#3498db" });
  const [errors, setErrors] = useState({});

  const counts = useMemo(() => {
    const map = {};
    expenses.forEach((e) => {
      map[e.categoryId] = (map[e.categoryId] || 0) + 1;
    });
    return map;
  }, [expenses]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: "", color: "#3498db" });
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({ name: cat.name, color: cat.color || "#3498db" });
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
    const payload = { name: form.name.trim(), color: form.color };
    try {
      if (editing) {
        update(editing.id, payload);
        toast.success("Category updated");
      } else {
        add(payload);
        toast.success("Category added");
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
      toast.success("Category deleted");
      setDeleting(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Categories</h2>
          <p className="text-secondary small mb-0">
            Organize expenses with custom color labels
          </p>
        </div>
        <Button variant="primary" onClick={openAdd}>
          + Add Category
        </Button>
      </div>

      {loading ? (
        <Card className="et-card">
          <Card.Body className="text-center py-5">
            <Spinner animation="border" size="sm" className="me-2" />
            <span className="text-secondary">Loading categories...</span>
          </Card.Body>
        </Card>
      ) : !categories.length ? (
        <Card className="et-card">
          <Card.Body className="text-center py-5 text-secondary">
            No categories yet. Add your first one
          </Card.Body>
        </Card>
      ) : (
        <Card className="et-card">
          <Table responsive hover className="align-middle mb-0">
            <thead>
              <tr>
                <th>Category</th>
                <th>Color</th>
                <th>Expenses</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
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
              ))}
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
            <Form.Group className="mb-3" controlId="cat-name">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g. Groceries, Subscriptions"
                value={form.name}
                isInvalid={!!errors.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                counts[deleting.id]
                  ? ` (${counts[deleting.id]} existing expense(s) will show as Uncategorized.)`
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
