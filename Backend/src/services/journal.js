export function record(
  log,
  time,
  type,
  node,
  source,
  before,
  after,
  cause,
  result,
  impact,
) {
  log.push({
    id: log.length + 1,
    time,
    type,
    node,
    source,
    before,
    after,
    cause,
    result,
    impact,
  });
}
export function toCsv(rows) {
  const keys = [
    "id",
    "time",
    "type",
    "node",
    "source",
    "before",
    "after",
    "cause",
    "result",
    "impact",
  ];
  function quote(value) {
    let s = String(value ?? "");
    if (/^[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  }
  return (
    "\uFEFF" +
    [keys, ...rows.map((row) => keys.map((key) => row[key]))]
      .map((values) => values.map(quote).join(","))
      .join("\r\n")
  );
}
