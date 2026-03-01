import {
  VersionedTransaction,
  LAMPORTS_PER_SOL,
} from '@solana/web3.js'
import { AnchorProvider } from '@coral-xyz/anchor'
import NodeWallet from '@coral-xyz/anchor/dist/cjs/nodewallet.js'
import { PumpFunSDK } from 'pumpdotfun-sdk'
import {
  keypair,
  connection,
  ONECLAW_MINT,
  SOL_MINT,
  SLIPPAGE_BPS,
} from './config.js'
import { log } from './logger.js'

// Initialise Pump.fun SDK
const wallet   = new NodeWallet(keypair)
const provider = new AnchorProvider(connection, wallet, { commitment: 'confirmed' })
export const pumpSdk = new PumpFunSDK(provider)

// ─────────────────────────────────────────
// Buy $ONECLAW with SOL.
// Uses the bonding curve while the token hasn't graduated.
// Falls back to Jupiter v6 after graduation to Raydium.
// ─────────────────────────────────────────
export async function buyback(solAmount: number): Promise<{
  tokensBought: number
  tx: string
  source: 'bonding_curve' | 'jupiter'
}> {
  const lamports = BigInt(Math.floor(solAmount * LAMPORTS_PER_SOL))

  // Check if the token is still on the bonding curve
  const curve = await pumpSdk.getBondingCurveAccount(ONECLAW_MINT)

  if (curve && !curve.complete) {
    // ── Pre-graduation: buy directly on Pump.fun bonding curve ──
    log.info('buying on bonding curve', { solAmount })

    const result = await pumpSdk.buy(
      keypair,
      ONECLAW_MINT,
      lamports,
      SLIPPAGE_BPS,
    )

    if (!result.success || !result.signature) {
      throw new Error(`Pump.fun buy failed: ${result.error ?? 'unknown error'}`)
    }

    // getBuyPrice returns tokens in base units (6 decimals)
    const tokensBought = Number(curve.getBuyPrice(lamports)) / 1e6

    log.info('bonding curve buy complete', { tx: result.signature, tokensBought })
    return { tokensBought, tx: result.signature, source: 'bonding_curve' }
  }

  // ── Post-graduation: route through Jupiter v6 REST API ──
  log.info('token graduated — buying via Jupiter', { solAmount })

  // 1. Get quote
  const quoteUrl =
    `https://quote-api.jup.ag/v6/quote` +
    `?inputMint=${SOL_MINT}` +
    `&outputMint=${ONECLAW_MINT.toBase58()}` +
    `&amount=${lamports.toString()}` +
    `&slippageBps=${SLIPPAGE_BPS.toString()}`

  const quoteRes = await fetch(quoteUrl)
  if (!quoteRes.ok) throw new Error(`Jupiter quote failed: ${quoteRes.status}`)
  const quote = await quoteRes.json()

  // 2. Get swap transaction
  const swapRes = await fetch('https://quote-api.jup.ag/v6/swap', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      quoteResponse:    quote,
      userPublicKey:    keypair.publicKey.toBase58(),
      wrapAndUnwrapSol: true,
    }),
  })
  if (!swapRes.ok) throw new Error(`Jupiter swap build failed: ${swapRes.status}`)
  const { swapTransaction } = await swapRes.json()

  // 3. Deserialize, sign, send
  const txBuf = Buffer.from(swapTransaction, 'base64')
  const tx    = VersionedTransaction.deserialize(txBuf)
  tx.sign([keypair])

  const sig = await connection.sendRawTransaction(tx.serialize(), {
    skipPreflight:       false,
    maxRetries:          3,
    preflightCommitment: 'confirmed',
  })
  await connection.confirmTransaction(sig, 'confirmed')

  const tokensBought = Number(quote.outAmount) / 1e6
  log.info('jupiter buy complete', { tx: sig, tokensBought })
  return { tokensBought, tx: sig, source: 'jupiter' }
}
