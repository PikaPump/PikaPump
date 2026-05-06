import dotenv from "dotenv";
dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "") throw new Error(`Missing required env var: ${name}`);
  return value.trim();
}

function optionalNumber(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n)) throw new Error(`Invalid number for ${name}: ${raw}`);
  return n;
}

export const config = {
  rpcUrl: required("RPC_URL"),
  commitment: process.env.COMMITMENT || "confirmed",
  treasuryPrivateKey: required("TREASURY_PRIVATE_KEY"),
  treasuryPublicKey: required("TREASURY_PUBLIC_KEY"),
  pikaMint: required("PIKA_MINT_ADDRESS"),
  vaultWallet: required("VAULT_WALLET_ADDRESS"),
  pumpPortalApiKey: process.env.PUMPPORTAL_API_KEY || "",
  enableFeeClaim: process.env.ENABLE_FEE_CLAIM === "true",
  buybackPercent: optionalNumber("BUYBACK_PERCENT", 50),
  minSolToRun: optionalNumber("MIN_SOL_TO_RUN", 0.05),
  maxSolPerBuyback: optionalNumber("MAX_SOL_PER_BUYBACK", 0.25),
  minSolReserve: optionalNumber("MIN_SOL_RESERVE", 0.03),
  slippageBps: optionalNumber("SLIPPAGE_BPS", 500),
  cooldownMinutes: optionalNumber("COOLDOWN_MINUTES", 60),
  dryRun: process.env.DRY_RUN !== "false",
  logFile: process.env.LOG_FILE || "logs/pikabot.log",
  stateFile: process.env.STATE_FILE || "logs/state.json",
  solscanBase: process.env.SOLSCAN_BASE || "https://solscan.io/tx/"
};

if (config.buybackPercent < 0 || config.buybackPercent > 100) {
  throw new Error("BUYBACK_PERCENT must be between 0 and 100");
}
