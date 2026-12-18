import { readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { z } from "zod";

const file = "/lab/private/db-password";

export function databasePassword(create = false) {
  if (create) {
    try {
      writeFileSync(file, randomBytes(32).toString("hex"), { flag: "wx", mode: 0o600 });
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  }
  return z.string().regex(/^[a-f0-9]{64}$/).parse(readFileSync(file, "utf8"));
}

export function runtimeUrl() {
  const name = z.string().regex(/^[A-Za-z0-9_]+$/).parse(process.env.DATABASE_NAME);
  return `postgresql://redeslab_api:${databasePassword()}@db:5432/${name}?connection_limit=16`;
}
