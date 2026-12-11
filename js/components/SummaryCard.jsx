function SummaryCard({ title, value, subtitle, variant = "primary", loading = false }) {
  return (
    <Card className="et-card h-100">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start mb-2">
          <span className="text-secondary small fw-semibold text-uppercase">
            {title}
          </span>
          <Badge bg={variant} pill>
            {subtitle || "Total"}
          </Badge>
        </div>
        {loading ? (
          <Placeholder as="div" animation="glow">
            <Placeholder xs={8} size="lg" />
          </Placeholder>
        ) : (
          <div className={`et-summary-value text-${variant}`}>{value}</div>
        )}
      </Card.Body>
    </Card>
  );
}
