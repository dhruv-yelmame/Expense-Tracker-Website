function TransactionForm({
  show,
  onHide,
  onSave,
  initial,
  categories,
  defaultType = "expense",
}) {
  const [type, setType] = useState(defaultType);
  const [form, setForm] = useState({
    amount: "",
    categoryId: "",
    date: todayISO(),
    method: PAYMENT_METHODS[0],
    note: "",
  });
  const [errors, setErrors] = useState({});

  const typeCategories = useMemo(
    () => categories.filter((c) => categoryType(c) === type),
    [categories, type]
  );

  useEffect(() => {
    if (show) {
      const nextType = initial?.type || defaultType;
      const matchingCats = categories.filter(
        (c) => categoryType(c) === nextType
      );
      setType(nextType);
      if (initial) {
        const hasValidCat = matchingCats.some(
          (c) => c.id === initial.categoryId
        );
        setForm({
          amount: String(initial.amount),
          categoryId: hasValidCat ? initial.categoryId : "",
          date: initial.date || todayISO(),
          method: initial.method || PAYMENT_METHODS[0],
          note: initial.note || initial.source || "",
        });
      } else {
        setForm({
          amount: "",
          categoryId: matchingCats[0]?.id || "",
          date: todayISO(),
          method: PAYMENT_METHODS[0],
          note: "",
        });
      }
      setErrors({});
    }
  }, [show, initial, defaultType, categories]);

  const handleTypeSwitch = (nextType) => {
    if (initial) return;
    setType(nextType);
    const matching = categories.filter((c) => categoryType(c) === nextType);
    setForm((prev) => ({
      ...prev,
      categoryId: matching[0]?.id || "",
    }));
    setErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs =
      type === "income"
        ? validateIncome({ ...form, source: form.note })
        : validateExpense(form);

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const selectedCat = categories.find((c) => c.id === form.categoryId);
    const payload =
      type === "income"
        ? {
            categoryId: form.categoryId,
            source: form.note.trim() || selectedCat?.name || "Income",
            amount: Number(Number(form.amount).toFixed(2)),
            date: form.date,
            note: form.note.trim(),
          }
        : {
            amount: Number(Number(form.amount).toFixed(2)),
            categoryId: form.categoryId,
            date: form.date,
            method: form.method,
            note: form.note.trim(),
          };

    onSave(type, payload);
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title>
            {initial
              ? `Edit ${type === "income" ? "Income" : "Expense"}`
              : "Add Transaction"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Transaction Type</Form.Label>
            <div className="d-flex gap-2">
              <Button
                type="button"
                variant={type === "expense" ? "danger" : "outline-secondary"}
                className="flex-fill"
                disabled={!!initial}
                onClick={() => handleTypeSwitch("expense")}
              >
                <i className="bi bi-arrow-up-right-circle me-1" aria-hidden="true" />
                Expense
              </Button>
              <Button
                type="button"
                variant={type === "income" ? "success" : "outline-secondary"}
                className="flex-fill"
                disabled={!!initial}
                onClick={() => handleTypeSwitch("income")}
              >
                <i className="bi bi-arrow-down-left-circle me-1" aria-hidden="true" />
                Income
              </Button>
            </div>
          </Form.Group>

          <Form.Group className="mb-3" controlId="tx-amount">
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
                onChange={(e) => {
                  setForm({ ...form, amount: e.target.value });
                  if (errors.amount) setErrors({ ...errors, amount: "" });
                }}
                autoFocus
              />
              <Form.Control.Feedback type="invalid">
                {errors.amount}
              </Form.Control.Feedback>
            </InputGroup>
          </Form.Group>

          <Row className="g-3 mb-3">
            <Col xs={12} sm={6}>
              <Form.Group controlId="tx-category">
                <Form.Label>Category</Form.Label>
                <Form.Select
                  value={form.categoryId}
                  isInvalid={!!errors.categoryId}
                  onChange={(e) => {
                    setForm({ ...form, categoryId: e.target.value });
                    if (errors.categoryId) setErrors({ ...errors, categoryId: "" });
                  }}
                >
                  <option value="">Select category</option>
                  {typeCategories.map((c) => (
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
              <Form.Group controlId="tx-date">
                <Form.Label>Date</Form.Label>
                <Form.Control
                  type="date"
                  max={todayISO()}
                  value={form.date}
                  isInvalid={!!errors.date}
                  onChange={(e) => {
                    setForm({ ...form, date: e.target.value });
                    if (errors.date) setErrors({ ...errors, date: "" });
                  }}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.date}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          {type === "expense" && (
            <Form.Group className="mb-3" controlId="tx-method">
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
          )}

          <Form.Group controlId="tx-note">
            <div className="d-flex justify-content-between">
              <Form.Label>Description</Form.Label>
              <small className="text-secondary">{form.note.length}/200</small>
            </div>
            <Form.Control
              as="textarea"
              rows={2}
              maxLength={220}
              placeholder={
                type === "income"
                  ? "e.g. Monthly salary, Freelance invoice"
                  : "e.g. Groceries, Metro pass, Electricity bill"
              }
              value={form.note}
              isInvalid={!!errors.note}
              onChange={(e) => {
                setForm({ ...form, note: e.target.value });
                if (errors.note) setErrors({ ...errors, note: "" });
              }}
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
          <Button variant={type === "income" ? "success" : "danger"} type="submit">
            {initial ? "Save Changes" : `Add ${type === "income" ? "Income" : "Expense"}`}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
