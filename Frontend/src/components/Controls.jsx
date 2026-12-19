import React from "react";
import { Play, Pause, StepForward, RotateCcw, Repeat2 } from "lucide-react";
export default function Controls({ lab: l }) {
  const { scenario: s, actions, run } = l.session;
  const ended = run.time === s.duration;
  return (
    <div className="controls">
      <button
        className="primary"
        disabled={l.busy || ended}
        onClick={() => l.play(!l.playing)}
      >
        {l.playing ? <Pause /> : <Play />}
        {l.playing ? "Pause" : run.time ? "Reprendre" : "Démarrer"}
      </button>
      <button disabled={l.busy || ended || l.playing} onClick={l.step}>
        <StepForward />
        Un pas
      </button>
      <button disabled={l.busy} onClick={() => l.load(s, actions)}>
        <Repeat2 />
        Rejouer
      </button>
      <button disabled={l.busy} onClick={() => l.load(s)}>
        <RotateCcw />
        Réinitialiser
      </button>
      <label>
        Vitesse{" "}
        <select value={l.speed} onChange={(e) => l.setSpeed(+e.target.value)}>
          <option value="1600">0,5×</option>
          <option value="800">1×</option>
          <option value="400">2×</option>
          <option value="200">4×</option>
        </select>
      </label>
    </div>
  );
}
