import {
  readFile,
  readdir,
  mkdir,
  writeFile,
  rename,
  rm,
} from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { validateScenario, validateActions } from "../models/validation.js";
import { simulate } from "../simulation/engine.js";
import { toCsv } from "../services/journal.js";
const directory = new URL("../../scenarios/", import.meta.url);
const custom = process.env.VIRUSZERO_SCENARIO_DIR
  ? new URL(process.env.VIRUSZERO_SCENARIO_DIR)
  : new URL("custom/", directory);
export async function list(req, res) {
  await mkdir(custom, { recursive: true });
  const paths = [
    new URL("entreprise.json", directory),
    new URL("lineaire.json", directory),
  ];
  for (const file of (await readdir(custom))
    .filter((f) => f.endsWith(".json"))
    .sort())
    paths.push(new URL(file, custom));
  res.json(
    await Promise.all(
      paths.map(async (url) => JSON.parse(await readFile(url, "utf8"))),
    ),
  );
}
export async function save(req, res) {
  const s = validateScenario(req.body);
  await mkdir(custom, { recursive: true });
  const id = randomUUID();
  const pending = new URL(id + ".tmp", custom);
  try {
    await writeFile(pending, JSON.stringify(s, null, 2), { flag: "wx" });
    await rename(pending, new URL(id + ".json", custom));
  } finally {
    await rm(pending, { force: true });
  }
  res.status(201).json(s);
}
export function execute(req, res) {
  const { scenario, actions, until } = req.body;
  res.json(simulate(scenario, actions, until));
}
export function action(req, res) {
  const { scenario, actions = [], decision, until } = req.body;
  validateScenario(scenario);
  validateActions(actions, scenario);
  const updated = [...actions, decision];
  res.json({ actions: updated, run: simulate(scenario, updated, until) });
}
export function compare(req, res) {
  const { scenario, left, right } = req.body;
  validateScenario(scenario);
  validateActions(left, scenario);
  validateActions(right, scenario);
  res.json({
    left: simulate(scenario, left),
    right: simulate(scenario, right),
  });
}
export function journal(req, res) {
  const { scenario, actions, until } = req.body;
  const { journal } = simulate(scenario, actions, until);
  if (req.params.format === "csv")
    return res.attachment("journal.csv").type("text/csv").send(toCsv(journal));
  if (req.params.format === "json")
    return res.attachment("journal.json").json(journal);
  res.status(400).json({ error: "Format attendu : csv ou json." });
}
