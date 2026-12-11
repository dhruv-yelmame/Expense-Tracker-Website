function ExpenseForm({ show, onHide, onSave, initial, categories }) {
  const emptyForm = useMemo(
    () => ({
      amount: "",
      categoryId: categories[0]?.id || "",
      date: todayISO(),
      method: PAYMENT_METHODS[0],
      note: "",
    }),
    [categories]
  );

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (show) {
      if (initial) {
        setForm({
          amount: String(initial.amount),
          categoryId: initial.categoryId || categories[0]?.id || "",
          date: initial.date || todayISO(),
          method: initial.method || PAYMENT_METHODS[0],
          note: initial.note || "",
        });
      } else {
        setForm({
          amount: "",
          categoryId: categories[0]?.id || "",
          date: todayISO(),
          method: PAYMENT_METHODS[0],
          note: "",
        });
      }
      setErrors({});
    }
  }, [show, initial, categories]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateExpense(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    onSave({
      amount: Number(Number(form.amount).toFixed(2)),
      categoryId: form.categoryId,
      date: form.date,
      method: form.method,
      note: form.note.trim(),
    });
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title>
            {initial ? "Edit Expense" : "Add Expense"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3" controlId="exp-amount">
            <Form.Label>Amount</Form.Label>
            <InputGroup hasValidation>
              <InputGroup.Text>₹</InputGroup.Text>
              <Form.Control
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={form.amount}
                isInvalid={!!errors.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                autoFocus
              />
              <Form.Control.Feedback type="invalid">
                {errors.amount}
              </Form.Control.Feedback>
            </InputGroup>
          </Form.Group>

          <Row className="g-3 mb-3">
            <Col xs={12} sm={6}>
              <Form.Group controlId="exp-category">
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
            </Col>

            <Col xs={12} sm={6}>
              <Form.Group controlId="exp-date">
                <Form.Label>Date</Form.Label>
                <Form.Control
                  type="date"
                  max={todayISO()}
                  value={form.date}
                  isInvalid={!!errors.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.date}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3" controlId="exp-method">
            <Form.Label>Payment Method</Form.Label>
            <Form.Select
              value={form.method}
              onChange={(e) => setForm({ ...form, method: e.target.value })}
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group controlId="exp-note">
            <div className="d-flex justify-content-between">
              <Form.Label>Note (optional)</Form.Label>
              <small className="text-secondary">{form.note.length}/200</small>
            </div>
            <Form.Control
              as="textarea"
              rows={2}
              maxLength={220}
              placeholder="e.g. Lunch, Metro pass, Electricity bill"
              value={form.note}
              isInvalid={!!errors.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
            <Form.Control.Feedback type="invalid">
              {errors.note}
            </Form.Control.Feedback>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            {initial ? "Save Changes" : "Add Expense"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
