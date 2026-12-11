function Income({ user }) {
  const toast = useToast();
  const {
    items: income,
    loading,
    add,
    update,
    remove,
  } = useStore(KEYS.income, user.id);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const [form, setForm] = useState({
    source: "",
    amount: "",
    date: todayISO(),
    note: "",
  });
  const [errors, setErrors] = useState({});

  const sorted = useMemo(
    () => [...income].sort((a, b) => b.date.localeCompare(a.date)),
    [income]
  );

  const openAdd = () => {
    setEditing(null);
    setForm({ source: "", amount: "", date: todayISO(), note: "" });
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      source: row.source || "",
      amount: String(row.amount),
      date: row.date || todayISO(),
      note: row.note || "",
    });
    setErrors({});
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateIncome(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    const payload = {
      source: form.source.trim(),
      amount: Number(Number(form.amount).toFixed(2)),
      date: form.date,
      note: form.note.trim(),
    };
    try {
      if (editing) {
        update(editing.id, payload);
        toast.success("Income updated");
      } else {
        add(payload);
        toast.success("Income added");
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
      toast.success("Income deleted");
      setDeleting(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Income</h2>
          <p className="text-secondary small mb-0">
            {income.length} entries &bull; Total:{" "}
            <strong className="text-success">{inr.format(sum(income))}</strong>
          </p>
        </div>
        <Button variant="primary" onClick={openAdd}>
          + Add Income
        </Button>
      </div>

      {loading ? (
        <Card className="et-card">
          <Card.Body className="text-center py-5">
            <Spinner animation="border" size="sm" className="me-2" />
            <span className="text-secondary">Loading income...</span>
          </Card.Body>
        </Card>
      ) : !sorted.length ? (
        <Card className="et-card">
          <Card.Body className="text-center py-5 text-secondary">
            No income yet. Add your first one
          </Card.Body>
        </Card>
      ) : (
        <Card className="et-card">
          <Table responsive hover className="align-middle mb-0">
            <thead>
              <tr>
                <th>Date</th>
                <th>Source</th>
                <th>Note</th>
                <th className="text-end">Amount</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => (
                <tr key={r.id}>
                  <td className="text-nowrap">{r.date}</td>
                  <td className="fw-semibold">{r.source}</td>
                  <td className="text-break" style={{ maxWidth: 260 }}>
                    {r.note || <span className="text-secondary">—</span>}
                  </td>
                  <td className="text-end fw-semibold text-success text-nowrap">
                    {inr.format(Number(r.amount) || 0)}
                  </td>
                  <td className="text-end text-nowrap">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="me-2"
                      onClick={() => openEdit(r)}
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
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      <Modal show={showForm} onHide={() => setShowForm(false)} centered>
        <Form onSubmit={handleSubmit} noValidate>
          <Modal.Header closeButton>
            <Modal.Title>{editing ? "Edit Income" : "Add Income"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3" controlId="inc-source">
              <Form.Label>Source</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g. Salary, Freelance, Dividend"
                value={form.source}
                isInvalid={!!errors.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                autoFocus
              />
              <Form.Control.Feedback type="invalid">
                {errors.source}
              </Form.Control.Feedback>
            </Form.Group>

            <Row className="g-3 mb-3">
              <Col xs={12} sm={6}>
                <Form.Group controlId="inc-amount">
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
                      onChange={(e) =>
                        setForm({ ...form, amount: e.target.value })
                      }
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.amount}
                    </Form.Control.Feedback>
                  </InputGroup>
                </Form.Group>
              </Col>

              <Col xs={12} sm={6}>
                <Form.Group controlId="inc-date">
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

            <Form.Group controlId="inc-note">
              <div className="d-flex justify-content-between">
                <Form.Label>Note (optional)</Form.Label>
                <small className="text-secondary">{form.note.length}/200</small>
              </div>
              <Form.Control
                as="textarea"
                rows={2}
                maxLength={220}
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
            <Button variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editing ? "Save Changes" : "Add Income"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal
        show={!!deleting}
        title="Delete Income"
        message={
          deleting
            ? `Delete income "${deleting.source}" (${inr.format(deleting.amount)})?`
            : ""
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
