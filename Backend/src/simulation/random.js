import { createHash } from "node:crypto";
// Une adresse stable dans la suite pseudo-aléatoire pour chaque contact orienté.
export function draw(seed, time, source, target) {
  return (
    createHash("sha256")
      .update(JSON.stringify([seed, time, source, target]))
      .digest()
      .readUInt32BE(0) /
    2 ** 32
  );
}
