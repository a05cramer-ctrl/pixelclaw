const links = [
  { group: 'Project', items: ['Docs', 'Roadmap', 'Proof', 'Source'] },
  {
    group: 'Links',
    items: [
      { label: 'Twitter',     href: 'https://x.com/PIXELCLAW_devt' },
      { label: 'Pump.fun',    href: 'https://pump.fun' },
      { label: 'DexScreener', href: 'https://dexscreener.com' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">
            PIXELCLAW
            <span className="live-badge">LIVE</span>
          </div>
          <p className="footer-tagline">
            An autonomous bot running a Pump.fun memecoin.<br />
            Dev rewards in. $PIXELCLAW buybacks out. Supply burns forever.
          </p>
          <div className="footer-status">
            <span className="status-dot" />
            Bot operational — last cycle 42s ago
          </div>
        </div>

        <div className="footer-links">
          {links.map((g) => (
            <div className="footer-group" key={g.group}>
              <span className="footer-group-label">{g.group}</span>
              <ul>
                {g.items.map((item) => {
                  const label = typeof item === 'string' ? item : item.label
                  const href  = typeof item === 'string' ? '#'   : item.href
                  return (
                    <li key={label}>
                      <a href={href} target={href !== '#' ? '_blank' : undefined} rel="noreferrer">
                        {label}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2025 PIXELCLAW. Fully autonomous. All burns are final.</span>
        <span>
          <a href="https://pixelclaw.lol" target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>
            pixelclaw.lol
          </a>{' '}
          · Built on Solana
        </span>
      </div>
    </footer>
  )
}
