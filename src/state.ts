import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";

type BotState = { lastRunAt?: string; lastBuybackTx?: string; lastVaultTx?: string };

export function readState(): BotState {
  if (!fs.existsSync(config.stateFile)) return {};
  return JSON.parse(fs.readFileSync(config.stateFile, "utf8")) as BotState;
}

export function writeState(state: BotState) {
  const dir = path.dirname(config.stateFile);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(config.stateFile, JSON.stringify(state, null, 2));
}

export function cooldownPassed(): boolean {
  const state = readState();
  if (!state.lastRunAt) return true;
  const last = new Date(state.lastRunAt).getTime();
  const minutes = (Date.now() - last) / 60000;
  return minutes >= config.cooldownMinutes;
}
