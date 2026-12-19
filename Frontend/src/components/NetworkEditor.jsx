import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import { initialComputers } from "../../../shared/scenario.js";

export default function NetworkEditor({ scenario, busy, onApply, onCancel }) {
  const [draft, setDraft] = useState(() => ({
    ...scenario,
    initial: initialComputers(scenario),
  }));
  const [name, setName] = useState("");
  const [neighbor, setNeighbor] = useState("");
  const [error, setError] = useState("");

  function addComputer() {
    const id = name.trim();
    if (!/^[A-Za-z0-9_-]{1,24}$/.test(id)) {
      setError("Utilisez 1 à 24 lettres, chiffres, tirets ou soulignés.");
      return;
    }
    if (draft.nodes.includes(id)) {
      setError("Cet identifiant existe déjà.");
      return;
    }
    setDraft({
      ...draft,
      nodes: [...draft.nodes, id],
      edges: neighbor ? [...draft.edges, [neighbor, id]] : draft.edges,
    });
    setName("");
    setError("");
  }

  function removeComputer(id) {
    setDraft({
      ...draft,
      nodes: draft.nodes.filter(node => node !== id),
      initial: draft.initial.filter(node => node !== id),
      edges: draft.edges.filter(edge => !edge.includes(id)),
      priority: draft.priority === id ? "" : draft.priority,
      strategies: draft.strategies?.map(plan => ({
        ...plan,
        actions: plan.actions.filter(action => action.node !== id),
      })),
    });
    if (neighbor === id) setNeighbor("");
    setError("");
  }

  function toggleInfection(id, checked) {
    const initial = checked ? [...draft.initial, id] : draft.initial.filter(node => node !== id);
    setDraft({ ...draft, initial });
  }

  return (
    <fieldset className="panel network-editor" disabled={busy}>
      <h2>Configurer le réseau</h2>
      <p>Cochez les postes infectés au pas 0. Supprimer un poste retire aussi ses liens et ses décisions planifiées.</p>
      <div className="computer-list">
        {draft.nodes.map(id => (
          <div className="computer-row" key={id}>
            <label>
              <input type="checkbox" checked={draft.initial.includes(id)}
                onChange={e => toggleInfection(id, e.target.checked)} />
              {id}
            </label>
            <button aria-label={"Supprimer " + id} disabled={draft.nodes.length === 1}
              onClick={() => removeComputer(id)}><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
      <div className="controls">
        <label>Nouveau poste<input value={name} placeholder="PC-13"
          onChange={e => setName(e.target.value)} /></label>
        <label>Relier le nouveau poste à<select value={neighbor} onChange={e => setNeighbor(e.target.value)}>
          <option value="">Aucune connexion</option>
          {draft.nodes.map(id => <option key={id}>{id}</option>)}
        </select></label>
        <button disabled={draft.nodes.length >= 40 || (neighbor && draft.edges.length >= 100)}
          onClick={addComputer}>Ajouter le poste</button>
      </div>
      {error && <p role="alert">{error}</p>}
      <label>Hôte du service prioritaire<select value={draft.priority}
        onChange={e => setDraft({...draft, priority: e.target.value})}>
        <option disabled value="">Choisir un poste</option>
        {draft.nodes.map(id => <option key={id}>{id}</option>)}
      </select></label>
      <p>{draft.initial.length ? draft.initial.length + " poste(s) infecté(s) au départ." : "Cochez au moins un poste."} Appliquer démarre une nouvelle session au pas 0.</p>
      <div className="controls">
        <button className="primary" disabled={!draft.initial.length || !draft.priority}
          onClick={() => onApply(draft)}>Appliquer au pas 0</button>
        <button onClick={onCancel}>Annuler</button>
      </div>
    </fieldset>
  );
}
