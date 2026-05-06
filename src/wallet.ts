import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import bs58 from "bs58";
import { config } from "./config.js";

export const LAMPORTS_PER_SOL_NUM = 1_000_000_000;

export function loadTreasuryKeypair(): Keypair {
  const raw = config.treasuryPrivateKey.trim();
  let secret: Uint8Array;

  if (raw.startsWith("[")) {
    secret = Uint8Array.from(JSON.parse(raw));
  } else {
    secret = bs58.decode(raw);
  }

  const kp = Keypair.fromSecretKey(secret);
  if (kp.publicKey.toBase58() !== config.treasuryPublicKey) {
    throw new Error("TREASURY_PUBLIC_KEY does not match TREASURY_PRIVATE_KEY");
  }
  return kp;
}

export function getConnection(): Connection {
  return new Connection(config.rpcUrl, config.commitment as any);
}

export function pubkey(value: string): PublicKey {
  return new PublicKey(value);
}

export async function getSolBalance(connection: Connection, owner: PublicKey): Promise<number> {
  const lamports = await connection.getBalance(owner);
  return lamports / LAMPORTS_PER_SOL_NUM;
}
