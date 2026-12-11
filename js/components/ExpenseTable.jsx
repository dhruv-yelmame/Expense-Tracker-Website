function ExpenseTable({
  rows,
  categoriesById,
  loading,
  page,
  totalPages,
  onPageChange,
  onEdit,
  onDelete,
  emptyMessage = "No expenses yet. Add your first one",
}) {
  if (loading) {
    return (
      <Card className="et-card">
        <Card.Body className="text-center py-5">
          <Spinner animation="border" role="status" size="sm" className="me-2" />
          <span className="text-secondary">Loading expenses...</span>
        </Card.Body>
      </Card>
    );
  }

  if (!rows.length) {
    return (
      <Card className="et-card">
        <Card.Body className="text-center py-5 text-secondary">
          <p className="mb-0">{emptyMessage}</p>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card className="et-card">
      <Table responsive hover className="align-middle mb-0">
        <thead>
          <tr>
            <th>Date</th>
            <th>Category</th>
            <th>Method</th>
            <th>Note</th>
            <th className="text-end">Amount</th>
            {(onEdit || onDelete) && <th className="text-end">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const cat = categoriesById[r.categoryId] || {
              name: "Uncategorized",
              color: "#7f8c8d",
            };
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
                      style={{ backgroundColor: cat.color }}
                    />
                    {cat.name}
                  </Badge>
                </td>
                <td>{r.method || "-"}</td>
                <td className="text-break" style={{ maxWidth: 260 }}>
                  {r.note || <span className="text-secondary">—</span>}
                </td>
                <td className="text-end fw-semibold text-nowrap">
                  {inr.format(Number(r.amount) || 0)}
                </td>
                {(onEdit || onDelete) && (
                  <td className="text-end text-nowrap">
                    {onEdit && (
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => onEdit(r)}
                      >
                        Edit
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => onDelete(r)}
                      >
                        Delete
                      </Button>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </Table>

      {totalPages > 1 && (
        <Card.Footer className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <small className="text-secondary">
            Page {page} of {totalPages}
          </small>
          <Pagination size="sm" className="mb-0">
            <Pagination.Prev
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            />
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Pagination.Item
                key={p}
                active={p === page}
                onClick={() => onPageChange(p)}
              >
                {p}
              </Pagination.Item>
            ))}
            <Pagination.Next
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
            />
          </Pagination>
        </Card.Footer>
      )}
    </Card>
  );
}
