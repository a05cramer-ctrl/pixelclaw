import { Transaction } from '@solana/web3.js'
import {
  getAssociatedTokenAddress,
  createBurnInstruction,
} from '@solana/spl-token'
import { keypair, connection, ONECLAW_MINT } from './config.js'
import { log } from './logger.js'

// ─────────────────────────────────────────
// Permanently burn $ONECLAW tokens.
// Tokens are pulled from the treasury wallet's ATA and destroyed.
// This is irreversible — burned tokens reduce total supply forever.
// ─────────────────────────────────────────
export async function burnTokens(amount: number): Promise<string> {
  // $ONECLAW has 6 decimals
  const rawAmount = BigInt(Math.floor(amount * 1e6))

  if (rawAmount === 0n) {
    throw new Error('Burn amount too small (rounds to 0 base units)')
  }

  // Get treasury wallet's associated token account for $ONECLAW
  const ata = await getAssociatedTokenAddress(
    ONECLAW_MINT,
    keypair.publicKey,
  )

  const ix = createBurnInstruction(
    ata,                 // source token account
    ONECLAW_MINT,        // mint
    keypair.publicKey,   // owner / authority
    rawAmount,           // amount in base units
  )

  const tx = new Transaction().add(ix)

  // Set recent blockhash and fee payer
  tx.recentBlockhash = (
    await connection.getLatestBlockhash('confirmed')
  ).blockhash
  tx.feePayer = keypair.publicKey

  tx.sign(keypair)

  const sig = await connection.sendRawTransaction(tx.serialize(), {
    skipPreflight:       false,
    preflightCommitment: 'confirmed',
  })

  await connection.confirmTransaction(sig, 'confirmed')

  log.info('burn confirmed', { sig, amount, rawAmount: rawAmount.toString() })
  return sig
}
