export function stats(rows) {
  const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
  const requests = sum("requests"),
    errors = sum("errors");
  const cost = rows.some((r) => r.cost_usd != null)
    ? Math.round(sum("cost_usd") * 100) / 100
    : null;
  return [
    requests ? (100 * errors) / requests : null,
    requests || null,
    cost,
    errors,
  ];
}
