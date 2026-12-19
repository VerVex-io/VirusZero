import { readFile, writeFile } from "node:fs/promises";
import { simulate } from "../src/simulation/engine.js";
import { toCsv } from "../src/services/journal.js";
for (const name of ["lineaire", "entreprise"]) {
  const s = JSON.parse(
    await readFile(new URL("../scenarios/" + name + ".json", import.meta.url)),
  );
  for (const [index, plan] of s.strategies.entries()) {
    const run = simulate(s, plan.actions);
    const prefix = new URL(
      "../../exports/" + name + "-" + (index + 1),
      import.meta.url,
    ).href;
    await writeFile(
      new URL(prefix + ".json"),
      JSON.stringify(
        {
          scenario: s.name,
          seed: s.seed,
          plan,
          stats: run.stats,
          journal: run.journal,
        },
        null,
        2,
      ),
    );
    if (name === "lineaire")
      await writeFile(new URL(prefix + ".csv"), toCsv(run.journal));
    console.log(s.name, plan.name, JSON.stringify(run.stats));
  }
}
