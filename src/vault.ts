import { Connection, Keypair } from "@solana/web3.js";
import { getAssociatedTokenAddressSync, createAssociatedTokenAccountInstruction, createTransferInstruction, getAccount, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { Transaction, PublicKey } from "@solana/web3.js";
import { config } from "./config.js";
import { logEvent } from "./logger.js";

export async function vaultAllPika(connection: Connection, treasury: Keypair): Promise<{ tx?: string; amountRaw: string }> {
  const mint = new PublicKey(config.pikaMint);
  const vault = new PublicKey(config.vaultWallet);
  const sourceAta = getAssociatedTokenAddressSync(mint, treasury.publicKey);
  const destAta = getAssociatedTokenAddressSync(mint, vault);

  let source;
  try {
    source = await getAccount(connection, sourceAta);
  } catch {
    logEvent("VAULT_SKIPPED", { reason: "Treasury has no token account yet" });
    return { amountRaw: "0" };
  }

  const amount = source.amount;
  if (amount === 0n) {
    logEvent("VAULT_SKIPPED", { reason: "No PIKA balance to vault" });
    return { amountRaw: "0" };
  }

  if (config.dryRun) {
    logEvent("DRY_RUN_VAULT", {
      amountRaw: amount.toString(),
      from: sourceAta.toBase58(),
      to: destAta.toBase58(),
      vault: vault.toBase58()
    });
    return { tx: "dry-run", amountRaw: amount.toString() };
  }

  const tx = new Transaction();
  try {
    await getAccount(connection, destAta);
  } catch {
    tx.add(createAssociatedTokenAccountInstruction(treasury.publicKey, destAta, vault, mint));
  }

  tx.add(createTransferInstruction(sourceAta, destAta, treasury.publicKey, amount, [], TOKEN_PROGRAM_ID));

  const sig = await connection.sendTransaction(tx, [treasury], { skipPreflight: false, maxRetries: 3 });
  await connection.confirmTransaction(sig, config.commitment as any);

  logEvent("VAULT_COMPLETE", {
    tx: sig,
    amountRaw: amount.toString(),
    vault: vault.toBase58()
  });

  return { tx: sig, amountRaw: amount.toString() };
}
