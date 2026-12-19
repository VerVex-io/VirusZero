import { validateScenario, validateActions } from "../models/validation.js";
import { record } from "../services/journal.js";
import { statistics } from "../services/statistics.js";
import { draw } from "./random.js";
import { initialComputers } from "../../../shared/scenario.js";
const state = (n) =>
  (n.infected ? "Infecté" : n.restorations ? "Restauré" : "Sain") +
  (n.isolated ? " · isolé" : "");
export function simulate(s, actions = [], until = s?.duration) {
  validateScenario(s);
  validateActions(actions, s);
  if (!Number.isInteger(until) || until < 0 || until > s.duration)
    throw Object.assign(new Error("Pas de simulation invalide."), {
      status: 400,
    });
  const nodes = s.nodes.map((id) => ({
    id,
    infected: false,
    isolated: false,
    restorations: 0,
    history: [],
    files: ["dossier.txt", "registre.csv"].map((name) => ({
      name,
      state: "Intact",
    })),
  }));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const host = byId.get(s.priority);
  const available = () => !host.infected && !host.isolated;
  const impact = (previous) =>
    previous === available()
      ? "Aucun"
      : available()
        ? "Service rétabli"
        : "Service interrompu";
  const journal = [],
    series = [];
  let time = 0,
    downtime = 0;
  function infect(n, source, cause) {
    const before = state(n),
      previous = available();
    n.infected = true;
    n.history.push({ time, source });
    for (const f of n.files) f.state = "Altéré";
    record(
      journal,
      time,
      "Infection",
      n.id,
      source,
      before,
      state(n),
      cause,
      "Deux fichiers altérés",
      impact(previous),
    );
  }
  for (const id of initialComputers(s)) infect(byId.get(id), null, "Incident initial");
  series.push(statistics(nodes, s.priority, 0, 0));
  const links = s.edges
    .flatMap(([a, b]) => [
      [a, b],
      [b, a],
    ])
    .sort(([a, b], [c, d]) =>
      a < c ? -1 : a > c ? 1 : b < d ? -1 : b > d ? 1 : 0,
    );
  for (time = 1; time <= until; time++) {
    for (const a of actions.filter((a) => a.time === time)) {
      const n = byId.get(a.node),
        before = state(n),
        previous = available();
      if (a.type === "isolate") n.isolated = true;
      else {
        n.isolated = false;
        n.infected = false;
        n.restorations++;
        for (const f of n.files) f.state = "Intact";
      }
      record(
        journal,
        time,
        a.type === "isolate" ? "Isolement" : "Restauration",
        n.id,
        null,
        before,
        state(n),
        "Décision avant contacts",
        a.type === "isolate"
          ? "Connexions suspendues"
          : "Fichiers intacts, poste reconnecté",
        impact(previous),
      );
    }
    // Seuls les postes infectés au début de la phase peuvent émettre.
    const sources = new Set(nodes.filter((n) => n.infected).map((n) => n.id));
    for (const [source, target] of links) {
      const n = byId.get(target);
      if (!sources.has(source) || n.infected) continue;
      let cause;
      if (byId.get(source).isolated) cause = "Source isolée";
      else if (n.isolated) cause = "Destination isolée";
      else {
        const value = draw(s.seed, time, source, target);
        cause = "Tirage " + value.toPrecision(8) + " ; seuil " + s.probability;
        if (value < s.probability) {
          infect(n, source, cause);
          continue;
        }
      }
      record(
        journal,
        time,
        "Contact",
        target,
        source,
        state(n),
        state(n),
        cause,
        "Aucune transmission",
        "Aucun",
      );
    }
    if (!available()) downtime++;
    series.push(statistics(nodes, s.priority, time, downtime));
  }
  return { time: until, nodes, stats: series.at(-1), series, journal };
}
