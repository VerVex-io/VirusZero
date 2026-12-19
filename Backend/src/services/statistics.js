export function statistics(nodes, priority, time, downtime) {
  const infected = nodes.filter((n) => n.infected).length;
  const host = nodes.find((n) => n.id === priority);
  return {
    total: nodes.length,
    healthy: nodes.length - infected,
    infected,
    isolated: nodes.filter((n) => n.isolated).length,
    restored: nodes.filter((n) => n.restorations > 0).length,
    affected: nodes.filter((n) => n.history.length > 0).length,
    percent: (100 * infected) / nodes.length,
    available: !host.isolated && !host.infected,
    downtime,
    availability: time ? (100 * (time - downtime)) / time : null,
  };
}
