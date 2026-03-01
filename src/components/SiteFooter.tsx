const links = [
  { group: 'Token',    items: ['Pump.fun', 'Birdeye', 'DexScreener', 'Solscan'] },
  { group: 'Project',  items: ['Docs', 'Roadmap', 'Proof', 'Source'] },
  { group: 'Community', items: ['X (Twitter)', 'Telegram', 'Discord'] },
]

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">
            ONECLAW
            <span className="live-badge">LIVE</span>
          </div>
          <p className="footer-tagline">
            An autonomous bot running a Pump.fun memecoin.<br />
            Dev rewards in. Buybacks out. Supply burns forever.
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
                {g.items.map((item) => (
                  <li key={item}><a href="#">{item}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2025 ONECLAW. Fully autonomous. All burns are final.</span>
        <span>Built on Solana</span>
      </div>
    </footer>
  )
}
