import { VersionedTransaction, Connection, Keypair } from "@solana/web3.js";
import { config } from "./config.js";
import { LAMPORTS_PER_SOL_NUM } from "./wallet.js";
import { logEvent } from "./logger.js";

const SOL_MINT = "So11111111111111111111111111111111111111112";
const JUP_QUOTE_URL = "https://quote-api.jup.ag/v6/quote";
const JUP_SWAP_URL = "https://quote-api.jup.ag/v6/swap";

type QuoteResponse = Record<string, any>;

export async function getJupiterQuote(solAmount: number): Promise<QuoteResponse> {
  const amountLamports = Math.floor(solAmount * LAMPORTS_PER_SOL_NUM);
  const url = new URL(JUP_QUOTE_URL);
  url.searchParams.set("inputMint", SOL_MINT);
  url.searchParams.set("outputMint", config.pikaMint);
  url.searchParams.set("amount", amountLamports.toString());
  url.searchParams.set("slippageBps", config.slippageBps.toString());

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Jupiter quote failed: ${res.status} ${await res.text()}`);
  return (await res.json()) as QuoteResponse;
}

export async function executeJupiterSwap(connection: Connection, treasury: Keypair, solAmount: number) {
  const quote = await getJupiterQuote(solAmount);

  logEvent("JUPITER_QUOTE", {
    inAmount: quote.inAmount,
    outAmount: quote.outAmount,
    priceImpactPct: quote.priceImpactPct,
    routePlanLength: Array.isArray(quote.routePlan) ? quote.routePlan.length : undefined
  });

  if (config.dryRun) {
    return { tx: "dry-run", estimatedOutAmount: quote.outAmount ?? "0" };
  }

  const swapRes = await fetch(JUP_SWAP_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      quoteResponse: quote,
      userPublicKey: treasury.publicKey.toBase58(),
      wrapAndUnwrapSol: true,
      dynamicComputeUnitLimit: true,
      prioritizationFeeLamports: "auto"
    })
  });

  if (!swapRes.ok) throw new Error(`Jupiter swap build failed: ${swapRes.status} ${await swapRes.text()}`);
  const swapJson = (await swapRes.json()) as { swapTransaction: string };
  const txBuf = Buffer.from(swapJson.swapTransaction, "base64");
  const transaction = VersionedTransaction.deserialize(txBuf);
  transaction.sign([treasury]);

  const sig = await connection.sendRawTransaction(transaction.serialize(), {
    skipPreflight: false,
    maxRetries: 3
  });
  await connection.confirmTransaction(sig, config.commitment as any);

  return { tx: sig, estimatedOutAmount: quote.outAmount ?? "0" };
}
