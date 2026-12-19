import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { simulate } from "../src/simulation/engine.js";
import { draw } from "../src/simulation/random.js";
import { validateScenario } from "../src/models/validation.js";
const read = (name) =>
  JSON.parse(
    readFileSync(new URL("../scenarios/" + name + ".json", import.meta.url)),
  );
const abc = read("lineaire"),
  company = read("entreprise");
const action = (node, time = 1, type = "isolate") => ({ node, time, type });
test("Plusieurs origines au pas zéro : historique, service, propagation et rejeu", () => {
  const scenario = { ...abc, initial: ["A", "B"] };
  const start = simulate(scenario, [], 0);
  assert.equal(start.stats.infected, 2);
  assert.equal(start.stats.affected, 2);
  assert.equal(start.stats.available, false);
  assert.deepEqual(start.journal.map(e => [e.time, e.node, e.source]), [[0,"A",null],[0,"B",null]]);
  assert.ok(start.nodes.slice(0,2).every(n => n.history.length === 1 && n.files.every(f => f.state === "Altéré")));
  assert.equal(simulate(scenario, [], 1).stats.infected, 3);
  assert.deepEqual(simulate(scenario), simulate(scenario));
  assert.deepEqual(simulate({...abc, initial:["A"]}), simulate(abc));
  for (const initial of [[], ["A","A"], ["A","Z"]]) {
    assert.throws(() => simulate({...abc, initial}));
  }
});
test("A–B–C : deux confinements, une seule continuité de service", () => {
  const [b, a] = abc.strategies.map((p) => simulate(abc, p.actions));
  for (const r of [b, a]) {
    assert.equal(r.stats.affected, 1);
    assert.equal(r.nodes[0].infected, true);
    assert.equal(r.journal.filter((e) => e.type === "Infection").length, 1);
  }
  assert.equal(b.stats.availability, 0);
  assert.equal(a.stats.availability, 100);
  assert.equal(b.journal[1].impact, "Service interrompu");
  assert.equal(a.journal[1].impact, "Aucun");
  assert.equal(b.journal[2].cause, "Destination isolée");
  assert.equal(a.journal[2].cause, "Source isolée");
});
test("Rejeu et comparaison reproductibles sur le parc entreprise", () => {
  const compare = () =>
    company.strategies.map((p) => simulate(company, p.actions));
  const [a, b] = compare();
  assert.deepEqual([a, b], compare());
  assert.ok(a.stats.affected > b.stats.affected);
  assert.ok(a.stats.availability < b.stats.availability);
});
test("La graine peut changer les infections", () => {
  const values = new Set(
    Array.from(
      { length: 30 },
      (_, seed) =>
        simulate({ ...abc, seed, probability: 0.5 }, [], 1).stats.infected,
    ),
  );
  assert.equal(values.size, 2);
});
test("Un confinement indépendant conserve le tirage orienté", () => {
  const s = { ...abc, nodes: [...abc.nodes, "D"] };
  assert.deepEqual(
    simulate(s).nodes,
    simulate(s, [action("D")]).nodes.map((n) =>
      n.id === "D" ? { ...n, isolated: false } : n,
    ),
  );
  assert.equal(
    simulate(s).journal[1].cause,
    simulate(s, [action("D")]).journal[2].cause,
  );
  assert.notEqual(draw(2, 1, "A", "B"), draw(2, 1, "B", "A"));
});
test("Pas synchrones, mutation des fichiers et réinfection sans double comptage", () => {
  const first = simulate(abc, [], 1);
  assert.deepEqual(
    first.nodes.map((n) => n.infected),
    [true, true, false],
  );
  assert.ok(first.nodes[1].files.every((f) => f.state === "Altéré"));
  const r = simulate(abc, [action("A", 2, "restore")], 2);
  assert.equal(r.nodes[0].history.length, 2);
  assert.equal(r.stats.affected, 3);
});
test("Restaurer désisole, répare et conserve la mémoire", () => {
  const r = simulate(abc, [action("A"), action("A", 2, "restore")], 2);
  const n = r.nodes[0];
  assert.equal(n.isolated, false);
  assert.equal(n.infected, false);
  assert.ok(n.files.every((f) => f.state === "Intact"));
  assert.equal(n.history.length, 1);
  assert.equal(r.stats.restored, 1);
  assert.equal(r.stats.affected, 1);
});
test("Disponibilité échantillonnée après les contacts", () => {
  const s = { ...abc, probability: 0, duration: 4 };
  const actions = [action("B"), action("B", 3, "restore")];
  assert.equal(simulate(s, actions, 0).stats.availability, null);
  const r = simulate(s, actions);
  assert.equal(r.stats.availability, 50);
  assert.equal(r.stats.downtime, 2);
  assert.equal(simulate(abc, [], 1).stats.available, false);
});
test("Cas inédit : couper le relais et conserver le service, sommet déconnecté intact", () => {
  const s = {
    ...abc,
    nodes: ["X", "Relais", "Y", "Z", "Solo"],
    initial: "X",
    priority: "Y",
    strategies: [],
    edges: [
      ["X", "Relais"],
      ["Relais", "Y"],
      ["Relais", "Z"],
      ["Y", "Z"],
    ],
  };
  assert.equal(simulate(s).stats.affected, 4);
  const r = simulate(s, [action("Relais")]);
  assert.equal(r.stats.affected, 1);
  assert.equal(r.stats.availability, 100);
  assert.equal(r.nodes.at(-1).infected, false);
});
test("Validation des entrées et des décisions", () => {
  for (const patch of [
    { seed: -1 },
    { duration: 0 },
    { nodes: ["A", "A"] },
    { edges: [["A", "A"]] },
    {
      edges: [
        ["B", "C"],
        ["C", "B"],
      ],
    },
    { priority: "?" },
    { probability: 2 },
    { strategies: [null] },
  ])
    assert.throws(() => validateScenario({ ...abc, ...patch }));
  assert.throws(() => simulate(abc, [action("D")]));
  assert.throws(() => simulate(abc, [], 9));
  assert.throws(() => simulate(abc, [action("A", 0)]));
});
test("Identifiants et preuves du journal", () => {
  const r = simulate(abc);
  assert.equal(new Set(r.journal.map((e) => e.id)).size, r.journal.length);
  for (const k of [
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
  ])
    assert.ok(k in r.journal[1]);
  assert.equal(r.journal[1].source, "A");
  assert.equal(r.journal[1].node, "B");
});
