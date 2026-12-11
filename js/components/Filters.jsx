function Filters({ filters, onChange, categories, onReset }) {
  return (
    <Card className="et-card mb-3">
      <Card.Body>
        <Row className="g-2 align-items-end">
          <Col xs={12} md={3}>
            <Form.Label htmlFor="filter-search" className="small fw-semibold mb-1">
              Search
            </Form.Label>
            <Form.Control
              id="filter-search"
              type="search"
              placeholder="Search note or method..."
              value={filters.q}
              onChange={(e) => onChange({ ...filters, q: e.target.value })}
            />
          </Col>

          <Col xs={6} md={2}>
            <Form.Label htmlFor="filter-from" className="small fw-semibold mb-1">
              From Date
            </Form.Label>
            <Form.Control
              id="filter-from"
              type="date"
              value={filters.from}
              onChange={(e) => onChange({ ...filters, from: e.target.value })}
            />
          </Col>

          <Col xs={6} md={2}>
            <Form.Label htmlFor="filter-to" className="small fw-semibold mb-1">
              To Date
            </Form.Label>
            <Form.Control
              id="filter-to"
              type="date"
              value={filters.to}
              onChange={(e) => onChange({ ...filters, to: e.target.value })}
            />
          </Col>

          <Col xs={6} md={2}>
            <Form.Label htmlFor="filter-cat" className="small fw-semibold mb-1">
              Category
            </Form.Label>
            <Form.Select
              id="filter-cat"
              value={filters.categoryId}
              onChange={(e) =>
                onChange({ ...filters, categoryId: e.target.value })
              }
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Form.Select>
          </Col>

          <Col xs={6} md={2}>
            <Form.Label htmlFor="filter-sort" className="small fw-semibold mb-1">
              Sort By
            </Form.Label>
            <Form.Select
              id="filter-sort"
              value={filters.sort}
              onChange={(e) => onChange({ ...filters, sort: e.target.value })}
            >
              <option value="date">Date (Newest)</option>
              <option value="date_asc">Date (Oldest)</option>
              <option value="amount">Amount (High to Low)</option>
              <option value="amount_asc">Amount (Low to High)</option>
            </Form.Select>
          </Col>

          <Col xs={12} md={1} className="d-grid">
            <Button variant="outline-secondary" onClick={onReset}>
              Clear
            </Button>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
}
