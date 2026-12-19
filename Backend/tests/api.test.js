import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
let server, base, dir, s;
before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "viruszero-"));
  process.env.VIRUSZERO_SCENARIO_DIR = pathToFileURL(dir + path.sep).href;
  const { app } = await import("../src/server.js");
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  base = "http://127.0.0.1:" + server.address().port + "/api/";
  s = (await (await fetch(base + "scenarios")).json())[1];
});
after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (dir) await rm(dir, { recursive: true, force: true });
});
const post = (url, data) =>
  fetch(base + url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
test("Importer, retrouver et exécuter un graphe personnalisé", async () => {
  const custom = {
    ...s,
    name: "Poste unique",
    nodes: ["Unique"],
    edges: [],
    initial: "Unique",
    priority: "Unique",
    strategies: [],
  };
  assert.equal((await post("scenarios", custom)).status, 201);
  assert.deepEqual(
    (await (await fetch(base + "scenarios")).json()).at(-1),
    custom,
  );
  assert.equal(
    (await (await post("simulation", { scenario: custom })).json()).stats
      .affected,
    1,
  );
  assert.equal(
    (await post("scenarios", { ...custom, initial: "X" })).status,
    400,
  );
});
test("Décision planifiée puis exécution et restauration via HTTP", async () => {
  const payload = {
    scenario: s,
    decision: { time: 1, type: "isolate", node: "B" },
    until: 0,
  };
  const scheduled = await (await post("actions", payload)).json();
  assert.equal(scheduled.run.stats.isolated, 0);
  const restored = await (
    await post("actions", {
      ...payload,
      actions: scheduled.actions,
      decision: { time: 2, type: "restore", node: "B" },
      until: 2,
    })
  ).json();
  assert.equal(restored.run.stats.restored, 1);
  assert.equal(restored.run.stats.isolated, 0);
});
test("Comparaison et export des preuves JSON / CSV", async () => {
  const [left, right] = s.strategies.map((p) => p.actions);
  const result = await (
    await post("comparaison", { scenario: s, left, right })
  ).json();
  assert.equal(result.right.stats.availability, 100);
  assert.equal(result.left.stats.availability, 0);
  const data = { scenario: s, actions: left };
  assert.deepEqual(
    await (await post("journal/json", data)).json(),
    result.left.journal,
  );
  const csv = await post("journal/csv", data);
  assert.match(csv.headers.get("content-type"), /csv/);
  assert.match(await csv.text(), /Destination isolée/);
});
test("Erreurs HTTP compréhensibles", async () => {
  assert.equal((await post("simulation", {})).status, 400);
  assert.equal((await post("comparaison", { scenario: s })).status, 400);
  assert.equal((await fetch(base + "inconnu")).status, 404);
});
