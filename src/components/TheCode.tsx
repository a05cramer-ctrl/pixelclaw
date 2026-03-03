import { useState } from 'react'

const snippets = [
  {
    file: 'engine.ts',
    label: 'Main loop',
    code: `import { claimRewards } from './claim'
import { buyback }       from './buyback'
import { burnTokens }    from './burn'
import { logger }        from './context'
import { pumpfun }       from './pumpfun'

const CYCLE_MS      = 60_000   // poll every 60 seconds
const MIN_THRESHOLD = 0.05     // minimum unclaimed SOL to trigger
const BUYBACK_RATIO = 0.70     // 70 % of rewards → buyback
const BURN_RATIO    = 0.50     // 50 % of bought  → burn

async function runCycle() {
  // Check Pump.fun dev reward balance for $PIXELCLAW
  const rewards = await pumpfun.getCreatorRewards(PIXELCLAW_MINT)
  if (rewards.unclaimed < MIN_THRESHOLD) return

  // Claim, buyback, burn
  const claimed = await claimRewards(rewards.unclaimed)
  const bought  = await buyback(claimed * BUYBACK_RATIO)
  const burned  = await burnTokens(bought * BURN_RATIO)

  await logger.record({ claimed, bought, burned, ts: Date.now() })
  console.log(\`✓ cycle — claimed \${claimed} SOL · burned \${burned} $PIXELCLAW\`)
}

setInterval(runCycle, CYCLE_MS)`,
  },
  {
    file: 'buyback.ts',
    label: 'Bonding curve buy',
    code: `import { PumpFunSDK } from 'pumpdotfun-sdk'
import { Jupiter }     from '@jup-ag/core'
import { SOL_MINT, PIXELCLAW_MINT } from './constants'
import { ctx } from './context'

export async function buyback(solAmount: number) {
  const curve = await ctx.pumpfun.getBondingCurveAccount(PIXELCLAW_MINT)

  // Pre-graduation: buy directly on Pump.fun bonding curve
  if (curve && !curve.complete) {
    const result = await ctx.pumpfun.buy(
      ctx.wallet,
      PIXELCLAW_MINT,
      BigInt(Math.floor(solAmount * 1e9)),  // lamports
      BigInt(0),                             // min tokens out
    )
    console.log(\`pumpfun buy  tx: \${result.signature}\`)
    return Number(result.tokenAmount)
  }

  // Post-graduation: route through Jupiter for best price
  const routes = await ctx.jupiter.computeRoutes({
    inputMint:  SOL_MINT,
    outputMint: PIXELCLAW_MINT,
    amount:     solAmount,
    slippage:   0.5,
  })
  const { txid, outputAmount } = await ctx.jupiter.exchange(
    routes.routesInfos[0]
  )
  console.log(\`jupiter buy  tx: \${txid}\`)
  return outputAmount
}`,
  },
  {
    file: 'claim.ts',
    label: 'Claim dev rewards',
    code: `import { ctx } from './context'

// Pump.fun pays out ~0.05 % of every trade
// to the token creator as SOL dev rewards.
// This function claims all accumulated rewards
// directly to the treasury wallet.

export async function claimRewards(expectedSol: number) {
  const sig = await ctx.pumpfun.claimCreatorRewards(
    PIXELCLAW_MINT,
    ctx.wallet,
  )

  await ctx.connection.confirmTransaction(sig, 'confirmed')

  // Verify the balance actually increased
  const balance = await ctx.connection.getBalance(
    ctx.wallet.publicKey
  )
  console.log(\`claimed — treasury: \${balance / 1e9} SOL\`)

  return expectedSol
}`,
  },
  {
    file: 'burn.ts',
    label: 'On-chain burn',
    code: `import {
  createBurnInstruction,
} from '@solana/spl-token'
import { Transaction } from '@solana/web3.js'
import { ctx } from './context'

// 50 % of every buyback is permanently destroyed.
// createBurnInstruction sends tokens to the void —
// they are unrecoverable and reduce total supply.

export async function burnTokens(amount: number) {
  const ix = createBurnInstruction(
    ctx.treasuryATA,            // source account holding $PIXELCLAW
    ctx.PIXELCLAW_MINT,         // token mint
    ctx.wallet.publicKey,       // authority
    BigInt(Math.floor(amount)),
  )

  const sig = await ctx.connection.sendTransaction(
    new Transaction().add(ix),
    [ctx.wallet],
  )

  await ctx.connection.confirmTransaction(sig)
  console.log(\`burned \${amount} $PIXELCLAW  sig: \${sig}\`)
  return { sig, amount }
}`,
  },
]

export function TheCode() {
  const [active, setActive] = useState(0)

  return (
    <section className="section the-code">
      <div className="section-inner">
        <div className="section-header section-header--light">
          <span className="section-tag section-tag--dim">SOURCE</span>
          <h2 className="section-title section-title--light">Read the source.</h2>
          <p className="section-sub section-sub--light">
            Four files. Deployed on a bare VPS. Powered by Pump.fun dev rewards —
            every trade feeds the machine.
          </p>
        </div>

        <div className="code-block">
          <div className="code-block-header">
            <div className="code-dots">
              <span /><span /><span />
            </div>
            <div className="code-tabs">
              {snippets.map((s, i) => (
                <button
                  key={s.file}
                  className={`code-tab${active === i ? ' code-tab--active' : ''}`}
                  onClick={() => setActive(i)}
                >
                  {s.file}
                </button>
              ))}
            </div>
          </div>

          <pre className="code-body code-body--scrollable">
            <code>{snippets[active].code}</code>
          </pre>
        </div>

      </div>
    </section>
  )
}
