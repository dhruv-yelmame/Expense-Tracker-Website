function BarChart({ data }) {
  if (!data.length) {
    return (
      <p className="text-secondary mb-0 py-4 text-center">No monthly data yet</p>
    );
  }

  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="et-bar-chart" role="img" aria-label="Monthly expenses bar chart">
      {data.map((d) => {
        const heightPct = Math.round((d.value / max) * 100);
        return (
          <div key={d.label} className="et-bar-group">
            <span className="et-bar-amount">{inr.format(d.value)}</span>
            <div className="et-bar-track">
              <div
                className="et-bar-fill"
                style={{ height: `${Math.max(heightPct, d.value > 0 ? 4 : 0)}%` }}
                title={`${d.label}: ${inr.format(d.value)}`}
              />
            </div>
            <span className="et-bar-label">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}
