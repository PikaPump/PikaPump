import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";

export function logEvent(event: string, data: Record<string, unknown> = {}) {
  const row = { time: new Date().toISOString(), event, ...data };
  console.log(JSON.stringify(row, null, 2));
  const dir = path.dirname(config.logFile);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(config.logFile, JSON.stringify(row) + "\n");
}
