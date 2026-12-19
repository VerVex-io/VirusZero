import React from "react";
import {
  NavLink,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import {
  Shield,
  Network,
  FolderOpen,
  GitCompareArrows,
  ScrollText,
  Activity,
} from "lucide-react";
import useLab from "./hooks/useLab";
import Monitor from "./pages/Monitor";
import Scenarios from "./pages/Scenarios";
import Compare from "./pages/Compare";
import Journal from "./pages/Journal";
const nav = [
  ["/simulation", "Simulation", Network],
  ["/scenarios", "Scénarios", FolderOpen],
  ["/comparaison", "Comparaison", GitCompareArrows],
  ["/journal", "Journal", ScrollText],
];
export default function App() {
  const l = useLab(),
    location = useLocation(),
    title = nav.find((n) => n[0] === location.pathname)?.[1] || nav[0][1];
  return (
    <div className="shell">
      <aside>
        <div className="brand">
          <Shield />
          <div>
            Virus <em>Zéro</em>
            <small>CYBER DEFENSE SIMULATOR</small>
          </div>
        </div>
        <nav>
          {nav.map(([path, label, Icon]) => (
            <NavLink key={path} to={path} end>
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>
        <footer>
          ESSTHS · 3LI
          <br />
          Sécurité informatique · 2026/27
        </footer>
      </aside>
      <main>
        <div className="topline">
          <span>Console de défense / {title}</span>
          <span className="online">
            <i />
            {l.session ? "API connectée" : "Connexion"}
          </span>
        </div>
        <div className="heading">
          <div>
            <small>LABORATOIRE DE SIMULATION</small>
            <h1>{title}</h1>
          </div>
          {l.session && (
            <span className="tag">
              <Activity size={14} />
              {l.playing
                ? "En cours"
                : l.session.run.time === l.session.scenario.duration
                  ? "Terminé"
                  : "En attente"}
            </span>
          )}
        </div>
        {l.error && (
          <p className="error" role="alert">
            {l.error}
          </p>
        )}
        {l.session ? (
          <Routes>
            <Route path="/simulation" element={<Monitor lab={l} />} />
            <Route path="/scenarios" element={<Scenarios lab={l} />} />
            <Route
              path="/comparaison"
              element={
                <Compare key={JSON.stringify(l.session.scenario)} lab={l} />
              }
            />
            <Route path="/journal" element={<Journal lab={l} />} />
            <Route path="*" element={<Navigate to="/simulation" replace />} />
          </Routes>
        ) : (
          <p>Chargement du laboratoire…</p>
        )}
      </main>
    </div>
  );
}
