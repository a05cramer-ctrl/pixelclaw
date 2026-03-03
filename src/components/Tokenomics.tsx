const supply = [
  { label: 'Total Supply',   value: '1,000,000,000', unit: '$PIXELCLAW' },
  { label: 'Burned',         value: '16,610,000',    unit: 'tokens' },
  { label: 'Liquidity Pool', value: '68%',           unit: 'of supply' },
  { label: 'Treasury',       value: '0.01',          unit: 'SOL' },
]

const mechanics = [
  {
    title: 'Fee Claiming',
    desc: 'Every trade in the $PIXELCLAW pool generates a dev reward fee. The bot claims these fees autonomously with no human intervention.',
  },
  {
    title: 'Buyback & Burn',
    desc: '70% of claimed SOL goes to market-buy $PIXELCLAW via Jupiter. 50% of every buy is burned permanently, making each cycle deflationary.',
  },
  {
    title: 'Compounding Treasury',
    desc: 'The remaining 30% of fees compounds in treasury, giving the bot a growing reserve to execute larger buybacks over time.',
  },
  {
    title: 'No Human Keys',
    desc: 'The treasury keypair is embedded in the bot at deploy time. No multisig. No team wallet. Once launched, no one can redirect funds.',
  },
]

export function Tokenomics() {
  return (
    <section className="section tokenomics">
      <div className="section-inner">
        <div className="section-header">
          <span className="section-tag">TOKENOMICS</span>
          <h2 className="section-title">Built to shrink.</h2>
          <p className="section-sub">
            Every transaction makes the supply smaller. The bot never stops.
          </p>
        </div>

        <div className="tknmx-layout">
          {/* Left — supply stats */}
          <div className="supply-stats">
            {supply.map((s) => (
              <div className="supply-row" key={s.label}>
                <span className="supply-label">{s.label}</span>
                <div className="supply-right">
                  <span className="supply-value">{s.value}</span>
                  <span className="supply-unit">{s.unit}</span>
                </div>
              </div>
            ))}

            {/* Burn progress bar */}
            <div className="burn-bar-wrap">
              <div className="burn-bar-label">
                <span>Burn progress</span>
                <span>1.66%</span>
              </div>
              <div className="burn-bar-track">
                <div className="burn-bar-fill" style={{ width: '1.66%' }} />
              </div>
            </div>
          </div>

          {/* Right — mechanic cards */}
          <div className="mechanics-grid">
            {mechanics.map((m) => (
              <div className="mechanic-card" key={m.title}>
                <span className="mechanic-title">{m.title}</span>
                <p className="mechanic-desc">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
