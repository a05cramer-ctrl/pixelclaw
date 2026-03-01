import { keypair, ONECLAW_MINT, CYCLE_MS, MIN_SOL, BUYBACK_RATIO, BURN_RATIO } from './config.js'
import { runCycle } from './engine.js'
import { log } from './logger.js'

log.info('ONECLAW bot starting', {
  wallet:       keypair.publicKey.toBase58(),
  mint:         ONECLAW_MINT.toBase58(),
  cycleMs:      CYCLE_MS,
  minSol:       MIN_SOL,
  buybackRatio: BUYBACK_RATIO,
  burnRatio:    BURN_RATIO,
})

async function loop() {
  try {
    await runCycle()
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err)
    log.error('cycle error — will retry next interval', { message })
  }

  setTimeout(loop, CYCLE_MS)
}

// Run immediately on startup, then on interval
loop()
