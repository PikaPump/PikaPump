import { config } from "../src/config.js";
import { getConnection, pubkey } from "../src/wallet.js";
import { getAssociatedTokenAddressSync, getAccount } from "@solana/spl-token";

async function main() {
  const connection = getConnection();
  const mint = pubkey(config.pikaMint);
  const vault = pubkey(config.vaultWallet);
  const ata = getAssociatedTokenAddressSync(mint, vault);

  try {
    const account = await getAccount(connection, ata);
    console.log({ vault: vault.toBase58(), mint: mint.toBase58(), amountRaw: account.amount.toString() });
  } catch {
    console.log({ vault: vault.toBase58(), mint: mint.toBase58(), amountRaw: "0", note: "Vault token account not found yet" });
  }
}

main();
