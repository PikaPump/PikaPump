import { Connection, Keypair } from "@solana/web3.js";
import { config } from "./config.js";
import { logEvent } from "./logger.js";
import { executeJupiterSwap } from "./jupiter.js";

export function calculateBuybackAmount(availableSol: number): number {
  const spendable = Math.max(0, availableSol - config.minSolReserve);
  const percentageAmount = spendable * (config.buybackPercent / 100);
  return Math.min(percentageAmount, config.maxSolPerBuyback);
}

export async function executeBuyback(connection: Connection, treasury: Keypair, availableSol: number) {
  const solToSpend = calculateBuybackAmount(availableSol);

  if (solToSpend < config.minSolToRun) {
    logEvent("BUYBACK_SKIPPED", {
      reason: "Below minimum buyback threshold after reserve",
      availableSol,
      solToSpend,
      minSolToRun: config.minSolToRun,
      minSolReserve: config.minSolReserve
    });
    return null;
  }

  logEvent("BUYBACK_PREPARED", {
    availableSol,
    solToSpend,
    buybackPercent: config.buybackPercent,
    maxSolPerBuyback: config.maxSolPerBuyback,
    dryRun: config.dryRun
  });

  const result = await executeJupiterSwap(connection, treasury, solToSpend);

  logEvent("BUYBACK_COMPLETE", result);

  return result;
}
