import { initialComputers } from "../../../shared/scenario.js";

function check(condition, message) {
  if (!condition) throw Object.assign(new Error(message), { status: 400 });
}
const label = (s) =>
  typeof s === "string" && s.trim().length > 0 && s.length <= 80;
const integer = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
export function validateActions(actions, s) {
  check(
    Array.isArray(actions) && actions.length <= 200,
    "La liste accepte au plus 200 décisions.",
  );
  for (const a of actions) {
    check(
      a && integer(a.time, 1, s.duration),
      "Le pas de décision doit être compris entre 1 et la durée.",
    );
    check(s.nodes.includes(a.node), "Poste de décision inconnu.");
    check(
      ["isolate", "restore"].includes(a.type),
      "Décision attendue : isolate ou restore.",
    );
  }
  return actions;
}
export function validateScenario(s) {
  check(
    s && label(s.name),
    "Donnez un nom au scénario (80 caractères maximum).",
  );
  check(
    Array.isArray(s.nodes) && integer(s.nodes.length, 1, 40),
    "Le graphe accepte de 1 à 40 postes.",
  );
  check(
    s.nodes.every(
      (n) => typeof n === "string" && /^[A-Za-z0-9_-]{1,24}$/.test(n),
    ),
    "Identifiants de poste : 1 à 24 lettres ASCII, chiffres, tirets ou soulignés.",
  );
  check(
    new Set(s.nodes).size === s.nodes.length,
    "Chaque identifiant doit être unique.",
  );
  check(
    s.nodes.includes(s.priority),
    "Le service prioritaire doit appartenir au graphe.",
  );
  const origins = initialComputers(s);
  check(
    origins.length > 0 && origins.every(id => s.nodes.includes(id)) &&
      new Set(origins).size === origins.length,
    "Choisissez au moins un poste infecté initial. Chaque poste doit exister et apparaître une seule fois.",
  );
  check(
    Array.isArray(s.edges) && s.edges.length <= 100,
    "Le graphe accepte jusqu’à 100 connexions.",
  );
  const seen = new Set();
  for (const e of s.edges) {
    check(
      Array.isArray(e) &&
        e.length === 2 &&
        e.every((n) => s.nodes.includes(n)) &&
        e[0] !== e[1],
      "Connexion inconnue ou boucle sur un poste.",
    );
    const key = [...e].sort().join("|");
    check(!seen.has(key), "Connexion en double.");
    seen.add(key);
  }
  check(
    integer(s.seed, 0, 4294967295),
    "La graine doit être un entier de 0 à 4294967295.",
  );
  check(integer(s.duration, 1, 100), "Durée attendue : 1 à 100 pas.");
  check(
    Number.isFinite(s.probability) && s.probability >= 0 && s.probability <= 1,
    "Probabilité attendue entre 0 et 1.",
  );
  if (s.strategies !== undefined) {
    check(
      Array.isArray(s.strategies) && s.strategies.length <= 12,
      "Liste de stratégies invalide.",
    );
    for (const plan of s.strategies) {
      check(plan && label(plan.name), "Nom de stratégie invalide.");
      validateActions(plan.actions, s);
    }
  }
  return s;
}
