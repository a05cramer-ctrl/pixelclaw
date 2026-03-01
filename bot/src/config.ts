import dotenv from 'dotenv'
import { Keypair, PublicKey, Connection } from '@solana/web3.js'
import bs58 from 'bs58'

dotenv.config()

function require_env(key: string): string {
  const val = process.env[key]
  if (!val) throw new Error(`Missing required env var: ${key}`)
  return val
}

// Wallet — loaded from base58 private key in .env
const privateKeyBytes = bs58.decode(require_env('TREASURY_PRIVATE_KEY'))
export const keypair   = Keypair.fromSecretKey(privateKeyBytes)

// Token mint — set this after you launch on Pump.fun
export const ONECLAW_MINT = new PublicKey(require_env('ONECLAW_MINT'))

// Solana RPC (use a paid RPC like Helius or QuickNode in production)
export const connection = new Connection(
  require_env('RPC_URL'),
  'confirmed'
)

// Cycle settings
export const CYCLE_MS       = Number(process.env.CYCLE_MS       ?? 60_000) // 60s
export const MIN_SOL        = Number(process.env.MIN_SOL        ?? 0.05)   // min SOL to trigger a cycle
export const RESERVE_SOL    = Number(process.env.RESERVE_SOL    ?? 0.01)   // always keep this in wallet for fees
export const BUYBACK_RATIO  = Number(process.env.BUYBACK_RATIO  ?? 0.70)   // 70% of available SOL → buyback
export const BURN_RATIO     = Number(process.env.BURN_RATIO     ?? 0.50)   // 50% of bought tokens → burn
export const SLIPPAGE_BPS   = BigInt(process.env.SLIPPAGE_BPS   ?? 100)    // 1% slippage

// Solana constants
export const SOL_MINT = 'So11111111111111111111111111111111111111112'
