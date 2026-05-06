# ⚡ PikaBot Treasury Vault

PikaBot is a transparent creator-fee treasury bot for Pika Pump. It can claim creator fees, use a capped percentage of available SOL for scheduled buybacks, and send purchased tokens to a public vault wallet.

## Public wording

Use this language publicly:

> PikaBot is a transparent treasury reinvestment system. Creator fees may be periodically used for buybacks, and acquired tokens may be sent to a public vault wallet. There are no promises, no guaranteed floor, and no hidden trading.

## Features

- Dry-run mode by default
- Treasury wallet balance checks
- SOL reserve protection
- Maximum buyback cap
- Cooldown/rate-limit protection
- Jupiter quote/swap integration hook
- SPL token vault transfer
- PumpPortal creator-fee claim hook placeholder
- Public logs for buybacks and vaulting

## Setup

```bash
npm install
cp .env.example .env
npm run check
npm run dry-run
```

## Required `.env` values

```env
TREASURY_PRIVATE_KEY=
TREASURY_PUBLIC_KEY=
PIKA_MINT_ADDRESS=
VAULT_WALLET_ADDRESS=
```

For the private key, use either a base58 private key or a Solana CLI JSON keypair array.

## Run live

Set:

```env
DRY_RUN=false
```

Then run:

```bash
npm start
```

## Transparency recommendation

Publish:

- Treasury wallet
- Vault wallet
- Buyback percentage
- Buyback cap
- Cooldown period
- Logs or transaction links

## Safety rules

- No fake volume
- No wash trading
- No stealth wallets
- No guaranteed floor claims
- Keep treasury activity public
