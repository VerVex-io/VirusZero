import React, { useState } from "react";
import { api, message } from "../services/api";
import Topology, { Legend } from "../components/Topology";
import Trend from "../components/Trend";
import { pct } from "./Monitor";
import { initialComputers } from "../../../shared/scenario.js";
function Editor({ s, title, actions, update }) {
  const [node, setNode] = useState(initialComputers(s)[0]),
    [time, setTime] = useState(1),
    [type, setType] = useState("isolate");
  return (
    <section className="panel">
      <small>CONFINEMENT</small>
      <h2>{title}</h2>
      <label>
        Modèle
        <select
          defaultValue=""
          onChange={(e) => {
            if (e.target.value !== "")
              update(s.strategies[e.target.value].actions);
          }}
        >
          <option value="">Choisir un modèle</option>
          {s.strategies?.map((p, i) => (
            <option value={i} key={i}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      {actions.map((a, i) => (
        <div className="file" key={i}>
          T{a.time} · {a.type === "restore" ? "Restaurer" : "Isoler"} {a.node}
          <button
            aria-label={"Retirer la décision " + (i + 1)}
            onClick={() => update(actions.filter((_, j) => i !== j))}
          >
            Retirer
          </button>
        </div>
      ))}
      <div className="controls">
        <label>
          Poste
          <select value={node} onChange={(e) => setNode(e.target.value)}>
            {s.nodes.map((id) => (
              <option key={id}>{id}</option>
            ))}
          </select>
        </label>
        <label>
          Décision
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="isolate">Isoler</option>
            <option value="restore">Restaurer</option>
          </select>
        </label>
        <label>
          Pas
          <input
            type="number"
            min="1"
            max={s.duration}
            value={time}
            onChange={(e) => setTime(+e.target.value)}
          />
        </label>
        <button
          disabled={!Number.isInteger(time) || time < 1 || time > s.duration}
          onClick={() => update([...actions, { time, node, type }])}
        >
          Ajouter
        </button>
      </div>
    </section>
  );
}
function signature(e) {
  return JSON.stringify([
    e.time,
    e.type,
    e.node,
    e.source,
    e.cause,
    e.result,
    e.impact,
    e.before,
    e.after,
  ]);
}
function Differences({ a, b }) {
  const other = new Set(b.journal.map(signature));
  const rows = a.journal.filter((e) => !other.has(signature(e)));
  return (
    <details>
      <summary>Événements propres à ce plan ({rows.length})</summary>
      <div className="differences">
        {rows.map((e) => (
          <p key={e.id}>
            <b>
              #{e.id} · T{e.time} · {e.type}
            </b>
            <br />
            {e.source && e.source + " → "}
            {e.node} · {e.cause} · {e.result} · {e.impact}
          </p>
        ))}
      </div>
    </details>
  );
}
export default function Compare({ lab: l }) {
  const s = l.session.scenario;
  const [left, L] = useState(s.strategies?.[0]?.actions || []),
    [right, R] = useState(s.strategies?.[1]?.actions || []);
  const [result, show] = useState(null),
    [wait, setWait] = useState(false);
  async function run() {
    setWait(true);
    try {
      show((await api.post("/comparaison", { scenario: s, left, right })).data);
    } catch (e) {
      l.setError(message(e));
    } finally {
      setWait(false);
    }
  }
  return (
    <>
      <section className="context">
        <b>{s.name}</b>
        <span>
          Graine {s.seed} · {s.duration} pas · foyers {initialComputers(s).join(", ")} · service{" "}
          {s.priority}
        </span>
      </section>
      <fieldset disabled={wait}>
        <div className="pair">
          <Editor
            title="Plan A"
            s={s}
            actions={left}
            update={(v) => {
              L(v);
              show(null);
            }}
          />
          <Editor
            title="Plan B"
            s={s}
            actions={right}
            update={(v) => {
              R(v);
              show(null);
            }}
          />
        </div>
      </fieldset>
      <button className="primary" disabled={wait} onClick={run}>
        Comparer les stratégies
      </button>
      {result && (
        <>
          <div className="pair">
            {[result.left, result.right].map((r, i) => (
              <section key={i} className="panel">
                <h2>Plan {i ? "B" : "A"} · résultat</h2>
                <Topology scenario={s} run={r} />
                <Legend />
                <dl>
                  {Object.entries({
                    "Touchés distincts": r.stats.affected,
                    "Infectés actifs": r.stats.infected,
                    "Postes isolés": r.stats.isolated,
                    "Postes restaurés": r.stats.restored,
                    Disponibilité: pct(r.stats.availability),
                    "Pas indisponibles": r.stats.downtime,
                  }).map(([k, v]) => (
                    <React.Fragment key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </React.Fragment>
                  ))}
                </dl>
                <Differences a={r} b={i ? result.left : result.right} />
              </section>
            ))}
          </div>
          <section className="panel">
            <h2>Lecture des résultats</h2>
            <p>
              Le plan A touche {result.left.stats.affected} poste(s) et préserve
              le service pendant {s.duration - result.left.stats.downtime} pas
              sur {s.duration}. Le plan B en touche{" "}
              {result.right.stats.affected} et maintient le service pendant{" "}
              {s.duration - result.right.stats.downtime} pas.
            </p>
            <p>
              {result.left.stats.affected === result.right.stats.affected &&
              result.left.stats.downtime !== result.right.stats.downtime
                ? "À confinement égal, privilégier le plan " +
                  (result.left.stats.downtime < result.right.stats.downtime
                    ? "A"
                    : "B") +
                  " préserve davantage le service prioritaire."
                : "Évaluez ensemble l’étendue de l’incident et la durée d’interruption. Les événements propres à chaque plan expliquent les écarts."}
            </p>
            <Trend
              series={result.left.series}
              second={result.right.series}
              duration={s.duration}
            />
          </section>
        </>
      )}
    </>
  );
}
