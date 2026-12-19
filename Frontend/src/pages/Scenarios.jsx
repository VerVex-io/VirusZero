import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, download, message } from "../services/api";
import { initialComputers } from "../../../shared/scenario.js";
export default function Scenarios({ lab: l }) {
  const [draft, edit] = useState(JSON.stringify(l.session.scenario, null, 2)),
    [notice, setNotice] = useState("");
  const navigate = useNavigate();
  async function use(s) {
    await l.load(s);
    navigate("/simulation");
  }
  async function save() {
    try {
      const s = JSON.parse(draft);
      const { data } = await api.post("/scenarios", s);
      l.setCatalog([...l.catalog, data]);
      setNotice("Scénario enregistré dans la bibliothèque.");
    } catch (e) {
      setNotice(
        e instanceof SyntaxError
          ? "JSON invalide. Vérifiez les virgules et les guillemets."
          : message(e),
      );
    }
  }
  return (
    <>
      <div className="cards">
        {l.catalog.map((s, i) => (
          <section className="panel" key={i}>
            <small>
              {s.nodes.length} POSTES · {s.duration} PAS
            </small>
            <h2>{s.name}</h2>
            <p>
              Infection initiale <b>{initialComputers(s).join(", ")}</b> · Service <b>{s.priority}</b>
            </p>
            <div className="controls">
              <button disabled={l.busy} onClick={() => use(s)}>
                Charger
              </button>
              <button
                onClick={() => {
                  edit(JSON.stringify(s, null, 2));
                  setNotice("Modèle chargé dans l’éditeur.");
                }}
              >
                Dupliquer
              </button>
              <button
                onClick={() =>
                  download(
                    JSON.stringify(s, null, 2),
                    "scenario.json",
                    "application/json",
                  )
                }
              >
                Exporter
              </button>
            </div>
          </section>
        ))}
      </div>
      <section className="panel">
        <h2>Créer ou importer un scénario</h2>
        <p>
          Modifiez les postes (nodes), les connexions (edges), les postes infectés au départ
          (initial), le service (priority), la graine (seed), la durée
          (duration) et la probabilité (probability).
        </p>
        <label>
          Importer un fichier JSON
          <input
            type="file"
            accept=".json,application/json"
            onChange={async (e) => {
              const f = e.target.files[0];
              if (f) {
                edit(await f.text());
                setNotice(
                  "Fichier chargé. Enregistrez pour valider le scénario.",
                );
              }
            }}
          />
        </label>
        <label>
          Définition JSON
          <textarea
            rows="18"
            value={draft}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <button className="primary" onClick={save}>
          Valider et enregistrer
        </button>
        <p role="status">{notice}</p>
      </section>
    </>
  );
}
