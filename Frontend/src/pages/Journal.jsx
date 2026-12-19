import React, { useState } from "react";
import { api, download, message } from "../services/api";
export default function Journal({ lab: l }) {
  const [query, Q] = useState(""),
    [type, T] = useState(""),
    [page, P] = useState(0);
  const rows = l.session.run.journal.filter(
    (e) =>
      (!type || e.type === type) &&
      Object.values(e)
        .join(" ")
        .toLocaleLowerCase("fr")
        .includes(query.toLocaleLowerCase("fr")),
  );
  const last = Math.max(0, Math.ceil(rows.length / 50) - 1),
    index = Math.min(page, last);
  async function save(fmt) {
    try {
      const { data } = await api.post("/journal/" + fmt, l.payload(), {
        responseType: "blob",
      });
      download(data, "journal." + fmt, data.type);
    } catch (e) {
      l.setError(message(e));
    }
  }
  return (
    <section className="panel">
      <header>
        <h2>Événements de simulation</h2>
        <span className="tag">{rows.length} événements</span>
      </header>
      <div className="controls">
        <label>
          Rechercher
          <input
            value={query}
            onChange={(e) => {
              Q(e.target.value);
              P(0);
            }}
            placeholder="Poste, cause, résultat…"
          />
        </label>
        <label>
          Type
          <select
            aria-label="Type"
            value={type}
            onChange={(e) => {
              T(e.target.value);
              P(0);
            }}
          >
            {["", "Infection", "Contact", "Isolement", "Restauration"].map(
              (t) => (
                <option key={t} value={t}>
                  {t || "Tous les types"}
                </option>
              ),
            )}
          </select>
        </label>
        <button onClick={() => save("csv")}>Exporter tout · CSV</button>
        <button onClick={() => save("json")}>Exporter tout · JSON</button>
      </div>
      <div className="table">
        <table>
          <thead>
            <tr>
              {[
                "ID",
                "Pas",
                "Événement",
                "Poste",
                "Source",
                "Avant",
                "Après",
                "Cause",
                "Résultat",
                "Service",
              ].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(index * 50, (index + 1) * 50).map((e) => (
              <tr key={e.id}>
                {[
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
                ].map((k) => (
                  <td key={k}>{e[k] ?? "—"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <p>Aucun événement correspondant.</p>}
      <div className="controls">
        <button disabled={!index} onClick={() => P(index - 1)}>
          Précédent
        </button>
        <span>
          {index + 1} / {last + 1}
        </span>
        <button disabled={index >= last} onClick={() => P(index + 1)}>
          Suivant
        </button>
      </div>
    </section>
  );
}
