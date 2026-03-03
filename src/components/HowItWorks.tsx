const steps = [
  {
    num: '01',
    title: 'Monitor',
    desc: 'Every 60 seconds the bot calls the Pump.fun API to check accumulated dev reward SOL for the $PIXELCLAW token. Dev rewards are earned on every single trade — buy or sell.',
    code: `const rewards = await pumpfun.getCreatorRewards(
  PIXELCLAW_MINT
)
if (rewards.unclaimed >= MIN_THRESHOLD) {
  await triggerCycle()
}`,
  },
  {
    num: '02',
    title: 'Claim',
    desc: 'When unclaimed rewards cross the threshold, the bot signs and broadcasts a Pump.fun claim instruction from the embedded treasury wallet. No multisig, no approval, no delay.',
    code: `const sig = await pumpfun.claimCreatorRewards(
  PIXELCLAW_MINT,
  wallet
)
await connection.confirmTransaction(sig)`,
  },
  {
    num: '03',
    title: 'Buyback',
    desc: '70% of claimed SOL is used to buy $PIXELCLAW directly on the Pump.fun bonding curve. After the token graduates to Raydium, the bot automatically switches to Jupiter for best price routing.',
    code: `const curve = await pumpfun.getBondingCurve(PIXELCLAW_MINT)

// Pre-graduation: buy on bonding curve
// Post-graduation: route through Jupiter
const bought = curve.complete
  ? await jupiter.buy(PIXELCLAW_MINT, sol * BUYBACK_RATIO)
  : await pumpfun.buy(wallet, PIXELCLAW_MINT, sol * BUYBACK_RATIO)`,
  },
  {
    num: '04',
    title: 'Burn',
    desc: '50% of every buyback is permanently burned via an on-chain SPL burn instruction. Supply decreases with every cycle. The remaining 30% stays in treasury to fund the next cycle.',
    code: `const ix = createBurnInstruction(
  wallet.ata,
  PIXELCLAW_MINT,
  wallet.publicKey,
  BigInt(Math.floor(bought * BURN_RATIO)),
)
await sendAndConfirm(new Transaction().add(ix))`,
  },
]

export function HowItWorks() {
  return (
    <section className="section how-it-works">
      <div className="section-inner">
        <div className="section-header">
          <span className="section-tag">MECHANICS</span>
          <h2 className="section-title">How the claw operates.</h2>
          <p className="section-sub">
            Four steps. No humans. Powered by Pump.fun dev rewards.
            Repeats every 60 seconds on Solana mainnet.
          </p>
        </div>

        <div className="steps-grid">
          {steps.map((s) => (
            <div className="step-card" key={s.num}>
              <div className="step-top">
                <span className="step-num">{s.num}</span>
                <span className="step-title">{s.title}</span>
              </div>
              <p className="step-desc">{s.desc}</p>
              <pre className="step-code"><code>{s.code}</code></pre>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
