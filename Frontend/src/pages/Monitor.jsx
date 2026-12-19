import React, { useState } from "react";
import {
  Network,
  Activity,
  ShieldCheck,
  Radio,
  Monitor as Computer,
} from "lucide-react";
import Topology, { Legend, status, labels } from "../components/Topology";
import Trend from "../components/Trend";
import Controls from "../components/Controls";
import NetworkEditor from "../components/NetworkEditor";
export function pct(v) {
  return v === null
    ? "—"
    : v.toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " %";
}
export default function Monitor({ lab: l }) {
  const { scenario: s, run, actions } = l.session,
    m = run.stats;
  const n = run.nodes.find((n) => n.id === l.selected) || run.nodes[0];
  const [when, setWhen] = useState(""),
    [type, setType] = useState("isolate");
  const next = run.time + 1;
  const [editing, setEditing] = useState(false);
  const metrics = [
    [Computer, "Parc simulé", m.total, "postes fictifs"],
    [Activity, "Infections actives", m.infected, pct(m.percent) + " du parc"],
    [
      ShieldCheck,
      "Postes isolés",
      m.isolated,
      m.affected + " touchés distincts",
    ],
    [
      Radio,
      "Service prioritaire",
      m.available ? "En ligne" : "Hors ligne",
      s.priority + " · " + pct(m.availability),
    ],
  ];
  return (
    <>
      <div className="metrics">
        {metrics.map(([Icon, title, value, sub]) => (
          <article key={title}>
            <div>
              <Icon size={16} />
              {title}
            </div>
            <strong>{value}</strong>
            <small>{sub}</small>
          </article>
        ))}
      </div>
      <section className="panel">
        <header>
          <div>
            <small>RÉSEAU ACTIF</small>
            <h2>
              <Network />
              {s.name}
            </h2>
          </div>
          <button disabled={l.busy || editing} onClick={() => { l.play(false); setEditing(true); }}>
            Configurer le réseau
          </button>
          <span className="tag">
            {s.nodes.length} postes · {s.edges.length} liens
          </span>
        </header>
        <Topology scenario={s} run={run} selected={n.id} onSelect={l.select} />
        <Legend />
      </section>
      {editing && <NetworkEditor scenario={s} busy={l.busy}
        onCancel={() => setEditing(false)}
        onApply={async draft => { if (await l.load(draft)) setEditing(false); }} />}
      <section className="panel">
        <header>
          <h2>Contrôle temporel</h2>
          <span className="mono">
            PAS {run.time} / {s.duration}
          </span>
        </header>
        <progress value={run.time} max={s.duration} />
        <Controls lab={l} />
      </section>
        <div className="pair">
          <section className="panel">
            <h2>Inspection du poste</h2>
            <label>
              Poste sélectionné
              <select value={n.id} onChange={(e) => l.select(e.target.value)}>
                {s.nodes.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <dl>
              {Object.entries({
                État: labels[status(n)],
                "Infection active": n.infected ? "Oui" : "Non",
                Isolement: n.isolated ? "Oui" : "Non",
                "Service prioritaire":
                  n.id === s.priority ? "Hébergé ici" : "Non",
                Voisins:
                  s.edges
                    .filter((e) => e.includes(n.id))
                    .map((e) => e.find((id) => id !== n.id))
                    .join(", ") || "Aucun",
                Infections:
                  n.history
                    .map((h) => "T" + h.time + " · " + (h.source || "origine"))
                    .join(", ") || "Aucune",
              }).map(([k, v]) => (
                <React.Fragment key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </React.Fragment>
              ))}
            </dl>
            {n.files.map((f) => (
              <p key={f.name} className="file">
                {f.name}
                <b>{f.state}</b>
              </p>
            ))}
          </section>
          <section className="panel">
            <h2>Décisions de confinement</h2>
            <p>
              Les actions immédiates avancent au prochain pas et précèdent les
              contacts.
            </p>
            <div className="controls">
              {[
                ["isolate", "Isoler"],
                ["restore", "Restaurer"],
              ].map(([k, v]) => (
                <button
                  key={k}
                  disabled={l.busy || next > s.duration}
                  onClick={() => l.decide(k, next, true)}
                >
                  {v} {n.id}
                </button>
              ))}
            </div>
            <hr />
            <label>
              Action planifiée
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="isolate">Isoler</option>
                <option value="restore">Restaurer</option>
              </select>
            </label>
            <label>
              Pas d’exécution
              <input
                type="number"
                min={next}
                max={s.duration}
                value={when || next}
                onChange={(e) => setWhen(e.target.value)}
              />
            </label>
            <button
              disabled={
                l.busy ||
                next > s.duration ||
                Number(when || next) < next ||
                Number(when || next) > s.duration
              }
              onClick={() => l.decide(type, Number(when || next), false)}
            >
              Programmer pour {n.id}
            </button>
            {actions.map((a, i) => (
              <p className="file" key={i}>
                T{a.time} · {a.node}
                <b>{a.type === "restore" ? "Restaurer" : "Isoler"}</b>
              </p>
            ))}
          </section>
        </div>
      <div className="pair">
        <section className="panel">
          <h2>Évolution des infections</h2>
          <Trend series={run.series} duration={s.duration} />
        </section>
        <section className="panel">
          <h2>Bilan du parc</h2>
          <dl>
            {Object.entries({
              "Postes sains": m.healthy,
              "Postes restaurés au moins une fois": m.restored,
              "Postes distincts touchés": m.affected,
              "Disponibilité du service": pct(m.availability),
              "Pas indisponibles": m.downtime,
              Graine: s.seed,
            }).map(([k, v]) => (
              <React.Fragment key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </React.Fragment>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
