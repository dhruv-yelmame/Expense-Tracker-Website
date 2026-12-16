function Filters({
  filters,
  onChange,
  categories,
  onReset,
  showTypeFilter = false,
}) {
  const filteredCategories = useMemo(() => {
    if (!showTypeFilter || !filters.type) return categories;
    return categories.filter((c) => categoryType(c) === filters.type);
  }, [categories, showTypeFilter, filters.type]);

  const hasActiveFilters = Boolean(
    filters.q ||
      filters.type ||
      filters.from ||
      filters.to ||
      filters.categoryId ||
      filters.sort !== "date"
  );

  return (
    <Card className="et-card mb-3">
      <Card.Body className="p-3">
        <div className="d-flex flex-wrap flex-lg-nowrap align-items-end gap-2">
          <div className="et-filter-search">
            <Form.Label htmlFor="filter-search" className="small fw-semibold mb-1">
              Search
            </Form.Label>
            <InputGroup>
              <InputGroup.Text className="bg-transparent">
                <i className="bi bi-search text-secondary" aria-hidden="true" />
              </InputGroup.Text>
              <Form.Control
                id="filter-search"
                type="text"
                placeholder="Search description, category, or amount..."
                value={filters.q}
                onChange={(e) => onChange({ ...filters, q: e.target.value })}
              />
              {filters.q && (
                <Button
                  variant="outline-secondary"
                  type="button"
                  aria-label="Clear search"
                  title="Clear search"
                  onClick={() => onChange({ ...filters, q: "" })}
                >
                  <i className="bi bi-x-lg" aria-hidden="true" />
                </Button>
              )}
            </InputGroup>
          </div>

          {showTypeFilter && (
            <div className="et-filter-type">
              <Form.Label htmlFor="filter-type" className="small fw-semibold mb-1">
                Type
              </Form.Label>
              <Form.Select
                id="filter-type"
                value={filters.type || ""}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    type: e.target.value,
                    categoryId: "",
                  })
                }
              >
                <option value="">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </Form.Select>
            </div>
          )}

          <div className="et-filter-cat">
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
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Form.Select>
          </div>

          <div className="et-filter-date">
            <Form.Label htmlFor="filter-from" className="small fw-semibold mb-1">
              From Date
            </Form.Label>
            <Form.Control
              id="filter-from"
              type="date"
              max={filters.to || todayISO()}
              value={filters.from}
              onChange={(e) => onChange({ ...filters, from: e.target.value })}
            />
          </div>

          <div className="et-filter-date">
            <Form.Label htmlFor="filter-to" className="small fw-semibold mb-1">
              To Date
            </Form.Label>
            <Form.Control
              id="filter-to"
              type="date"
              min={filters.from || undefined}
              max={todayISO()}
              value={filters.to}
              onChange={(e) => onChange({ ...filters, to: e.target.value })}
            />
          </div>

          <div className="et-filter-sort">
            <Form.Label htmlFor="filter-sort" className="small fw-semibold mb-1">
              Sort By
            </Form.Label>
            <Form.Select
              id="filter-sort"
              value={filters.sort}
              onChange={(e) => onChange({ ...filters, sort: e.target.value })}
            >
              <option value="date">Newest</option>
              <option value="date_asc">Oldest</option>
              <option value="amount">Highest ₹</option>
              <option value="amount_asc">Lowest ₹</option>
            </Form.Select>
          </div>

          <div className="et-filter-reset">
            <Button
              variant={hasActiveFilters ? "outline-danger" : "outline-secondary"}
              disabled={!hasActiveFilters}
              onClick={onReset}
              title="Reset all filters"
              className="text-nowrap"
            >
              <i className="bi bi-arrow-counterclockwise me-1" aria-hidden="true" />
              Reset
            </Button>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
