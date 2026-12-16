function BarChart({ series = [] }) {
  if (!series.length) {
    return (
      <p className="text-secondary mb-0 py-4 text-center">
        No income or expense data yet
      </p>
    );
  }

  const max = Math.max(
    ...series.flatMap((d) => [d.income || 0, d.expense || 0]),
    1
  );

  return (
    <div>
      <div className="d-flex justify-content-end gap-3 small mb-2">
        <span className="d-inline-flex align-items-center gap-1">
          <span className="et-color-dot bg-success" />
          <span>Income</span>
        </span>
        <span className="d-inline-flex align-items-center gap-1">
          <span className="et-color-dot bg-danger" />
          <span>Expense</span>
        </span>
      </div>
      <div
        className="et-bar-chart"
        role="img"
        aria-label="Income versus expense bar chart"
      >
        {series.map((d) => {
          const incPct = Math.round(((d.income || 0) / max) * 100);
          const expPct = Math.round(((d.expense || 0) / max) * 100);
          return (
            <div key={d.label} className="et-bar-group">
              <div className="et-bar-pair">
                <div
                  className="et-bar-income"
                  style={{
                    height: `${d.income > 0 ? Math.max(incPct, 4) : 0}%`,
                  }}
                  title={`${d.label} Income: ${inr.format(d.income || 0)}`}
                />
                <div
                  className="et-bar-expense"
                  style={{
                    height: `${d.expense > 0 ? Math.max(expPct, 4) : 0}%`,
                  }}
                  title={`${d.label} Expense: ${inr.format(d.expense || 0)}`}
                />
              </div>
              <span className="et-bar-label">{d.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
