import { LAMPORTS_PER_SOL } from '@solana/web3.js'
import {
  keypair,
  connection,
  MIN_SOL,
  RESERVE_SOL,
  BUYBACK_RATIO,
  BURN_RATIO,
} from './config.js'
import { buyback } from './buyback.js'
import { burnTokens } from './burn.js'
import { log } from './logger.js'

// ─────────────────────────────────────────
// One full cycle:
//   1. Check treasury wallet SOL balance
//      (Pump.fun dev rewards land here automatically on every trade)
//   2. If balance > MIN_SOL threshold → trigger buyback + burn
//   3. Keep RESERVE_SOL for transaction fees, spend the rest
// ─────────────────────────────────────────
export async function runCycle(): Promise<void> {
  const rawBalance = await connection.getBalance(keypair.publicKey, 'confirmed')
  const balanceSol = rawBalance / LAMPORTS_PER_SOL

  log.info('cycle check', {
    wallet:     keypair.publicKey.toBase58(),
    balanceSol: balanceSol.toFixed(6),
    threshold:  MIN_SOL,
  })

  if (balanceSol <= MIN_SOL) {
    log.info('balance below threshold — skipping cycle', { balanceSol })
    return
  }

  // Keep RESERVE_SOL in the wallet to cover future tx fees
  const available   = balanceSol - RESERVE_SOL
  const buyAmountSol = available * BUYBACK_RATIO

  if (buyAmountSol <= 0) {
    log.warn('buy amount is zero after reserve deduction', { available, RESERVE_SOL })
    return
  }

  // ── Buyback ──
  const { tokensBought, tx: buyTx, source } = await buyback(buyAmountSol)

  // ── Burn half the bought tokens ──
  const tokensToBurn = tokensBought * BURN_RATIO
  const burnTx       = await burnTokens(tokensToBurn)

  log.cycle({
    balanceSol,
    buyAmountSol,
    tokensBought,
    tokensBurned: tokensToBurn,
    buyTx,
    burnTx,
    source,
  })
}
