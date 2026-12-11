function Budgets({ user }) {
  const toast = useToast();
  const {
    items: budgets,
    loading,
    add,
    update,
    remove,
  } = useStore(KEYS.budgets, user.id);
  const { items: categories } = useStore(KEYS.categories, user.id);
  const { items: expenses } = useStore(KEYS.expenses, user.id);

  const [selectedMonth, setSelectedMonth] = useState(thisMonth());
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const [form, setForm] = useState({
    categoryId: "",
    month: thisMonth(),
    limit: "",
  });
  const [errors, setErrors] = useState({});

  const categoriesById = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const monthBudgets = useMemo(
    () => budgets.filter((b) => !selectedMonth || b.month === selectedMonth),
    [budgets, selectedMonth]
  );

  const openAdd = () => {
    setEditing(null);
    setForm({
      categoryId: categories[0]?.id || "",
      month: selectedMonth || thisMonth(),
      limit: "",
    });
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (b) => {
    setEditing(b);
    setForm({
      categoryId: b.categoryId,
      month: b.month,
      limit: String(b.limit),
    });
    setErrors({});
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateBudget(form, budgets, editing?.id);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    const payload = {
      categoryId: form.categoryId,
      month: form.month,
      limit: Number(Number(form.limit).toFixed(2)),
    };
    try {
      if (editing) {
        update(editing.id, payload);
        toast.success("Budget updated");
      } else {
        add(payload);
        toast.success("Budget set");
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
      toast.success("Budget deleted");
      setDeleting(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Budgets</h2>
          <p className="text-secondary small mb-0">
            Monthly category limits (warning at 80%, danger at 100%)
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <Form.Control
            type="month"
            aria-label="Filter budgets by month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            style={{ width: "auto" }}
          />
          <Button variant="primary" onClick={openAdd}>
            + Set Budget
          </Button>
        </div>
      </div>

      {loading ? (
        <Card className="et-card">
          <Card.Body className="text-center py-5">
            <Spinner animation="border" size="sm" className="me-2" />
            <span className="text-secondary">Loading budgets...</span>
          </Card.Body>
        </Card>
      ) : !monthBudgets.length ? (
        <Card className="et-card">
          <Card.Body className="text-center py-5 text-secondary">
            No budgets set for {selectedMonth || "any month"}. Set your first monthly limit
          </Card.Body>
        </Card>
      ) : (
        <Row className="g-3">
          {monthBudgets.map((b) => {
            const cat = categoriesById[b.categoryId] || {
              name: "Uncategorized",
              color: "#7f8c8d",
            };
            const spent = sum(
              expenses.filter(
                (e) =>
                  monthOf(e.date) === b.month && e.categoryId === b.categoryId
              )
            );
            const { pct, variant } = budgetStatus(spent, Number(b.limit));
            const remaining = Number(b.limit) - spent;

            return (
              <Col xs={12} md={6} key={b.id}>
                <Card className="et-card h-100">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <span
                          className="et-color-dot"
                          style={{ backgroundColor: cat.color }}
                        />
                        <h5 className="mb-0 fw-semibold">{cat.name}</h5>
                        <Badge bg="secondary">{b.month}</Badge>
                      </div>
                      <div className="d-flex gap-2">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => openEdit(b)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => setDeleting(b)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between small mb-2">
                      <span>
                        Spent: <strong>{inr.format(spent)}</strong>
                      </span>
                      <span>
                        Limit: <strong>{inr.format(Number(b.limit))}</strong>
                      </span>
                    </div>

                    <ProgressBar
                      now={Math.min(pct, 100)}
                      variant={variant}
                      label={`${pct}%`}
                      className="mb-2"
                    />

                    <div className="d-flex justify-content-between align-items-center small">
                      <span
                        className={
                          remaining < 0
                            ? "text-danger fw-semibold"
                            : "text-secondary"
                        }
                      >
                        {remaining >= 0
                          ? `${inr.format(remaining)} remaining`
                          : `Exceeded by ${inr.format(Math.abs(remaining))}`}
                      </span>
                      {pct >= 100 ? (
                        <Badge bg="danger">Limit Reached</Badge>
                      ) : pct >= 80 ? (
                        <Badge bg="warning" text="dark">
                          Near Limit
                        </Badge>
                      ) : (
                        <Badge bg="success">On Track</Badge>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      <Modal show={showForm} onHide={() => setShowForm(false)} centered>
        <Form onSubmit={handleSubmit} noValidate>
          <Modal.Header closeButton>
            <Modal.Title>{editing ? "Edit Budget" : "Set Budget"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3" controlId="bud-cat">
              <Form.Label>Category</Form.Label>
              <Form.Select
                value={form.categoryId}
                isInvalid={!!errors.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">
                {errors.categoryId}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="bud-month">
              <Form.Label>Month</Form.Label>
              <Form.Control
                type="month"
                value={form.month}
                isInvalid={!!errors.month}
                onChange={(e) => setForm({ ...form, month: e.target.value })}
              />
              <Form.Control.Feedback type="invalid">
                {errors.month}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group controlId="bud-limit">
              <Form.Label>Monthly Limit</Form.Label>
              <InputGroup hasValidation>
                <InputGroup.Text>₹</InputGroup.Text>
                <Form.Control
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={form.limit}
                  isInvalid={!!errors.limit}
                  onChange={(e) => setForm({ ...form, limit: e.target.value })}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.limit}
                </Form.Control.Feedback>
              </InputGroup>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editing ? "Save Changes" : "Save Budget"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal
        show={!!deleting}
        title="Delete Budget"
        message="Remove this monthly budget limit?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
