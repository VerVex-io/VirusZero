import { Router } from "express";
import * as lab from "../controllers/lab.js";
export const api = Router();
api.use((req, res, next) => {
  if (req.method === "POST" && (!req.body || Array.isArray(req.body)))
    return res.status(400).json({ error: "Objet JSON requis." });
  next();
});
api.get("/scenarios", lab.list);
api.post("/scenarios", lab.save);
api.post("/simulation", lab.execute);
api.post("/actions", lab.action);
api.post("/comparaison", lab.compare);
api.post("/journal/:format", lab.journal);
api.use((req, res) => res.status(404).json({ error: "Route API inconnue." }));
