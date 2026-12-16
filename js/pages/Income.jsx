function Income({ user }) {
  const {
    items: income,
    loading,
    add,
    update,
    remove,
  } = useStore(KEYS.income, user.id);
  const { items: categories } = useStore(KEYS.categories, user.id);

  const incomeCategories = useMemo(
    () => categories.filter((c) => categoryType(c) === "income"),
    [categories]
  );

  const categoriesById = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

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

  const [form, setForm] = useState({
    categoryId: "",
    source: "",
    amount: "",
    date: todayISO(),
    note: "",
  });
  const [errors, setErrors] = useState({});

  const effectiveFilters = useMemo(
    () => ({ ...filters, q: debouncedQ }),
    [filters, debouncedQ]
  );

  const filtered = useMemo(
    () => applyFilters(income, effectiveFilters, categoriesById),
    [income, effectiveFilters, categoriesById]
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

  const openAdd = () => {
    setEditing(null);
    setForm({
      categoryId: incomeCategories[0]?.id || "",
      source: "",
      amount: "",
      date: todayISO(),
      note: "",
    });
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (row) => {
    const hasValidCat = incomeCategories.some((c) => c.id === row.categoryId);
    setEditing(row);
    setForm({
      categoryId: hasValidCat ? row.categoryId : "",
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
    const chosenCat = categoriesById[form.categoryId];
    const payload = {
      categoryId: form.categoryId,
      source: form.source.trim() || chosenCat?.name || "Income",
      amount: Number(Number(form.amount).toFixed(2)),
      date: form.date,
      note: form.note.trim(),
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

  const handleExportCSV = () => {
    if (!filtered.length) return;
    const rows = filtered.map((r) => ({
      Date: r.date,
      Category:
        categoriesById[r.categoryId]?.name ||
        (!r.categoryId ? r.source : "") ||
        "Uncategorized",
      Amount: Number(r.amount).toFixed(2),
      Description: r.note || r.source || "",
    }));
    exportCSV(rows, `income-${todayISO()}.csv`);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Income</h2>
          <p className="text-secondary small mb-0">
            Showing {filtered.length} of {income.length} entries &bull; Total:{" "}
            <strong className="text-success">{inr.format(sum(filtered))}</strong>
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
          <Button variant="success" onClick={openAdd}>
            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
            Add Income
          </Button>
        </div>
      </div>

      <Filters
        filters={filters}
        onChange={setFilters}
        categories={incomeCategories}
        onReset={() => setFilters(initialFilters)}
      />

      {loading ? (
        <Card className="et-card">
          <Card.Body className="text-center py-5">
            <Spinner animation="border" size="sm" className="me-2" />
            <span className="text-secondary">Loading income...</span>
          </Card.Body>
        </Card>
      ) : !visibleRows.length ? (
        <Card className="et-card">
          <Card.Body className="text-center py-5 text-secondary">
            {income.length === 0
              ? "No income yet. Add your first one"
              : "No matching income entries found"}
          </Card.Body>
        </Card>
      ) : (
        <Card className="et-card">
          <Table responsive hover className="align-middle mb-0">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Description</th>
                <th className="text-end">Amount</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((r) => {
                const cat = categoriesById[r.categoryId];
                const label =
                  cat?.name || (!r.categoryId ? r.source : "") || "Uncategorized";
                const color = cat?.color || "#198754";
                return (
                  <tr key={r.id}>
                    <td className="text-nowrap">{r.date}</td>
                    <td>
                      <Badge
                        bg="secondary-subtle"
                        text="body"
                        className="border d-inline-flex align-items-center gap-2 fw-normal px-2 py-1"
                      >
                        <span
                          className="et-color-dot"
                          style={{ backgroundColor: color }}
                        />
                        {label}
                      </Badge>
                    </td>
                    <td className="text-break" style={{ maxWidth: 260 }}>
                      {r.note || r.source || <span className="text-secondary">—</span>}
                    </td>
                    <td className="text-end fw-semibold text-success text-nowrap">
                      +{inr.format(Number(r.amount) || 0)}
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

      <Modal show={showForm} onHide={() => setShowForm(false)} centered>
        <Form onSubmit={handleSubmit} noValidate>
          <Modal.Header closeButton>
            <Modal.Title>{editing ? "Edit Income" : "Add Income"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3" controlId="inc-cat">
              <Form.Label>Income Category</Form.Label>
              <Form.Select
                value={form.categoryId}
                isInvalid={!!errors.categoryId}
                onChange={(e) => {
                  setForm({ ...form, categoryId: e.target.value });
                  if (errors.categoryId) setErrors({ ...errors, categoryId: "" });
                }}
                autoFocus
              >
                <option value="">Select income category</option>
                {incomeCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">
                {errors.categoryId}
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
                      onChange={(e) => {
                        setForm({ ...form, amount: e.target.value });
                        if (errors.amount) setErrors({ ...errors, amount: "" });
                      }}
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

            <Form.Group controlId="inc-note">
              <div className="d-flex justify-content-between">
                <Form.Label>Description / Note (optional)</Form.Label>
                <small className="text-secondary">{form.note.length}/200</small>
              </div>
              <Form.Control
                as="textarea"
                rows={2}
                maxLength={220}
                placeholder="e.g. Monthly salary, Client project, Bonus"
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
            <Button variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button variant="success" type="submit">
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
            ? `Delete income "${categoriesById[deleting.categoryId]?.name || (!deleting.categoryId ? deleting.source : "") || "Uncategorized"}" (${inr.format(Number(deleting.amount) || 0)})?`
            : ""
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
