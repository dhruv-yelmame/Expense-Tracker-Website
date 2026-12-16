function PieChart({ data }) {
  const clean = data.filter((d) => d.value > 0);
  const total = clean.reduce((t, d) => t + d.value, 0);

  if (!total) {
    return <p className="text-secondary mb-0 py-4 text-center">No data yet</p>;
  }

  let slices = [];
  if (clean.length > 1) {
    let angle = -Math.PI / 2;
    slices = clean.map((d) => {
      const a = (d.value / total) * 2 * Math.PI;
      const x1 = 100 + 90 * Math.cos(angle);
      const y1 = 100 + 90 * Math.sin(angle);
      angle += a;
      const x2 = 100 + 90 * Math.cos(angle);
      const y2 = 100 + 90 * Math.sin(angle);
      return {
        ...d,
        path: `M100 100 L${x1} ${y1} A90 90 0 ${a > Math.PI ? 1 : 0} 1 ${x2} ${y2} Z`,
      };
    });
  }

  return (
    <Row className="align-items-center g-4">
      <Col xs={12} md={5} className="text-center">
        <svg
          viewBox="0 0 200 200"
          width="220"
          height="220"
          role="img"
          aria-label="Expenses by category pie chart"
        >
          {clean.length === 1 ? (
            <circle cx="100" cy="100" r="90" fill={clean[0].color}>
              <title>
                {clean[0].label}: {inr.format(clean[0].value)}
              </title>
            </circle>
          ) : (
            slices.map((s, idx) => (
              <path key={`${s.label}-${idx}`} d={s.path} fill={s.color}>
                <title>
                  {s.label}: {inr.format(s.value)} (
                  {Math.round((s.value / total) * 100)}%)
                </title>
              </path>
            ))
          )}
        </svg>
      </Col>
      <Col xs={12} md={7}>
        <ul className="et-pie-legend">
          {clean.map((d, idx) => {
            const pct = Math.round((d.value / total) * 100);
            return (
              <li key={`${d.label}-${idx}`}>
                <span className="d-flex align-items-center gap-2">
                  <span
                    className="et-color-dot"
                    style={{ backgroundColor: d.color }}
                  />
                  <span>{d.label}</span>
                </span>
                <span className="fw-semibold text-nowrap">
                  {inr.format(d.value)}{" "}
                  <small className="text-secondary fw-normal">({pct}%)</small>
                </span>
              </li>
            );
          })}
        </ul>
      </Col>
    </Row>
  );
}
