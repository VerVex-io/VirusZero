import express from "express";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { api } from "./routes/api.js";
export const app = express();
app.use(express.json({ limit: "128kb" }));
app.use("/api", api);
const dist = fileURLToPath(new URL("../../Frontend/dist/", import.meta.url));
app.use(express.static(dist));
app.get("/{*page}", (req, res) => res.sendFile(path.join(dist, "index.html")));
app.use((error, req, res, next) => {
  const status = error.status || 500;
  res
    .status(status)
    .json({
      error:
        error.type === "entity.parse.failed"
          ? "JSON illisible."
          : status < 500
            ? error.message
            : "Erreur interne du simulateur.",
    });
});
if (path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  app.listen(3001, "127.0.0.1", () =>
    console.log("Virus Zéro · http://127.0.0.1:3001"),
  );
