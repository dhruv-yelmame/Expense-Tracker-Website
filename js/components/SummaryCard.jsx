function SummaryCard({
  title,
  value,
  subtitle,
  variant = "primary",
  icon = "bi-graph-up",
  loading = false,
}) {
  return (
    <Card className="et-card h-100">
      <Card.Body className="p-3 p-md-4">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <div>
            <div className="text-secondary small fw-semibold text-uppercase mb-1">
              {title}
            </div>
            {loading ? (
              <Placeholder as="div" animation="glow">
                <Placeholder xs={8} size="lg" />
              </Placeholder>
            ) : (
              <div className={`et-summary-value text-${variant} mb-1`}>
                {value}
              </div>
            )}
            <Badge
              bg={`${variant}-subtle`}
              text={variant}
              className="fw-semibold"
            >
              {subtitle || "Total"}
            </Badge>
          </div>
          <span
            className={`et-icon-circle bg-${variant}-subtle text-${variant}`}
            aria-hidden="true"
          >
            <i className={`bi ${icon}`} />
          </span>
        </div>
      </Card.Body>
    </Card>
  );
}
