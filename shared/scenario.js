export function initialComputers(scenario) {
  return Array.isArray(scenario.initial) ? scenario.initial : [scenario.initial];
}
