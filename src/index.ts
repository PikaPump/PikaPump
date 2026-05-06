import { config } from "./config.js";
import { claimCreatorFees } from "./claimFees.js";
import { executeBuyback } from "./buyback.js";
import { vaultAllPika } from "./vault.js";
import { cooldownPassed, readState, writeState } from "./state.js";
import { getConnection, getSolBalance, loadTreasuryKeypair } from "./wallet.js";
import { logEvent } from "./logger.js";

async function main() {
  const connection = getConnection();
  const treasury = loadTreasuryKeypair();

  logEvent("PIKABOT_START", {
    treasury: treasury.publicKey.toBase58(),
    token: config.pikaMint,
    vault: config.vaultWallet,
    dryRun: config.dryRun
  });

  if (!cooldownPassed()) {
    logEvent("RUN_SKIPPED", { reason: "Cooldown active", cooldownMinutes: config.cooldownMinutes });
    return;
  }

  await claimCreatorFees();

  const solBalance = await getSolBalance(connection, treasury.publicKey);
  logEvent("TREASURY_BALANCE", { solBalance });

  const buyback = await executeBuyback(connection, treasury, solBalance);
  const vault = await vaultAllPika(connection, treasury);

  const state = readState();
  writeState({
    ...state,
    lastRunAt: new Date().toISOString(),
    lastBuybackTx: buyback?.tx,
    lastVaultTx: vault.tx
  });

  logEvent("PIKABOT_END", {
    buybackTx: buyback?.tx,
    vaultTx: vault.tx,
    vaultAmountRaw: vault.amountRaw
  });
}

main().catch((err) => {
  logEvent("PIKABOT_ERROR", { error: err?.message || String(err) });
  process.exit(1);
});
