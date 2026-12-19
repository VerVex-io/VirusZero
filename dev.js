import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
const require = createRequire(import.meta.url);
const vite = path.join(
  path.dirname(require.resolve("vite/package.json")),
  "bin/vite.js",
);
const services = [
  spawn(process.execPath, ["Backend/src/server.js"], { stdio: "inherit" }),
  spawn(process.execPath, [vite], { cwd: "Frontend", stdio: "inherit" }),
];
function close(code) {
  for (const service of services) service.kill();
  process.exit(code);
}
for (const service of services) service.on("exit", (code) => close(code ?? 0));
process.on("SIGINT", () => close(0));
process.on("SIGTERM", () => close(0));
