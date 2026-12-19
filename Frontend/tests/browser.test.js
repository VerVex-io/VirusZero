import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

// Le test utilise la compilation Vite et un catalogue temporaire indépendant.
test(
  "Parcours de la console compilée sur ordinateur et mobile",
  { timeout: 100000 },
  async (t) => {
    const dir = await mkdtemp(path.join(tmpdir(), "viruszero-ui-"));
    process.env.VIRUSZERO_SCENARIO_DIR = pathToFileURL(dir + path.sep).href;
    const { app } = await import("../../Backend/src/server.js");
    const server = await new Promise((resolve) => {
      const s = app.listen(0, "127.0.0.1", () => resolve(s));
    });
    t.after(async () => {
      await new Promise((resolve) => server.close(resolve));
      await rm(dir, { recursive: true, force: true });
    });
    const browser = await chromium.launch(
      process.env.CHROME_PATH
        ? { executablePath: process.env.CHROME_PATH }
        : { channel: "chrome" },
    );
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: { width: 1366, height: 900 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const click = (text) =>
      page.getByRole("button", { name: text, exact: true }).click();
    const nav = (text) =>
      page.getByRole("link", { name: text, exact: true }).click();
    async function visible(text) {
      await page.getByText(text, { exact: true }).first().waitFor();
    }
    page.setDefaultTimeout(7000);
    await page.goto("http://127.0.0.1:" + server.address().port);
    await page.waitForURL("**/simulation");
    await visible("Inspection du poste");
    await visible("Réseau d’entreprise");
    assert.ok((await page.locator("canvas").count()) >= 2);
    await click("Démarrer");
    await visible("PAS 1 / 16");
    await click("Pause");
    await click("Reprendre");
    await visible("PAS 2 / 16");
    await click("Pause");
    await nav("Scénarios");
    await page
      .locator("section")
      .filter({ has: page.getByRole("heading", { name: "Réseau linéaire" }) })
      .getByRole("button", { name: "Charger" })
      .click();
    await visible("Inspection du poste");
    await page.getByLabel("Poste sélectionné").selectOption("B");
    await click("Isoler B");
    await visible("Hors ligne");
    await page.getByLabel("Action planifiée").selectOption("restore");
    await page.getByLabel("Pas d’exécution").fill("3");
    await click("Programmer pour B");
    await page.locator(".file").filter({ hasText: "T3 · B" }).waitFor();
    await click("Un pas");
    await visible("PAS 2 / 8");
    await click("Un pas");
    await visible("PAS 3 / 8");
    await nav("Journal");
    await page.getByLabel("Type", { exact: true }).selectOption("Restauration");
    assert.equal(await page.locator("tbody tr").count(), 1);
    await page.getByLabel("Rechercher").fill("absent");
    await visible("Aucun événement correspondant.");
    for (const format of ["JSON", "CSV"]) {
      const promise = page.waitForEvent("download");
      await click("Exporter tout · " + format);
      const file = await promise;
      const data = await readFile(await file.path(), "utf8");
      assert.match(data, /Destination isolée/);
    }
    await nav("Simulation");
    await click("Rejouer");
    await visible("PAS 0 / 8");
    await click("Un pas");
    await visible("Hors ligne");
    await click("Réinitialiser");
    await visible("PAS 0 / 8");
    await visible("En ligne");
    await nav("Comparaison");
    await click("Comparer les stratégies");
    await visible("Plan B · résultat");
    assert.ok(
      (await page.locator("main").innerText()).includes(
        "privilégier le plan B",
      ),
    );
    await page.locator("summary").first().click();
    await visible("Événements propres à ce plan (9)");
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    );
    await nav("Scénarios");
    const input = page.locator("input[type=file]");
    await input.setInputFiles({
      name: "incorrect.json",
      mimeType: "application/json",
      buffer: Buffer.from("{}"),
    });
    await click("Valider et enregistrer");
    await visible("Donnez un nom au scénario (80 caractères maximum).");
    const custom = {
      name: "Parc inédit mobile",
      nodes: ["X", "R", "S", "I"],
      edges: [
        ["X", "R"],
        ["R", "S"],
      ],
      initial: "X",
      priority: "S",
      seed: 3,
      duration: 4,
      probability: 1,
    };
    await input.setInputFiles({
      name: "inédit.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(custom)),
    });
    await click("Valider et enregistrer");
    await visible("Scénario enregistré dans la bibliothèque.");
    const card = page
      .locator("section")
      .filter({ has: page.getByRole("heading", { name: custom.name }) });
    const exported = page.waitForEvent("download");
    await card.getByRole("button", { name: "Exporter" }).click();
    assert.deepEqual(
      JSON.parse(await readFile(await (await exported).path(), "utf8")),
      custom,
    );
    await card.getByRole("button", { name: "Charger" }).click();
    await visible("PAS 0 / 4");
    await click("Un pas");
    await visible("PAS 1 / 4");
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    );
    await click("Configurer le réseau");
    await page.getByLabel("Nouveau poste", {exact:true}).fill("PC-NEW");
    await page.getByLabel("Relier le nouveau poste à").selectOption("R");
    await click("Ajouter le poste");
    await click("Supprimer X");
    assert.ok(await page.getByRole("button", {name:"Appliquer au pas 0"}).isDisabled());
    await page.getByRole("checkbox", {name:"PC-NEW",exact:true}).check();
    await page.getByRole("checkbox", {name:"R",exact:true}).check();
    await click("Supprimer S");
    await page.getByLabel("Hôte du service prioritaire").selectOption("I");
    await click("Appliquer au pas 0"); await visible("PAS 0 / 4");
    await visible("3 postes · 1 liens");
    const infected = page.locator(".metrics article").filter({hasText:"Infections actives"});
    assert.equal(await infected.locator("strong").innerText(), "2");
    await nav("Journal");
    assert.deepEqual(await page.locator("tbody tr td:nth-child(4)").allTextContents(), ["PC-NEW","R"]);
    await nav("Comparaison"); await click("Comparer les stratégies"); await visible("Plan B · résultat");
    assert.deepEqual(errors, []);
  },
);
