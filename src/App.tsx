import { useEffect, useRef } from 'react'
import shipImg from './hf_20260303_062353_0a495cfc-12d7-45f3-99bc-1ec264c5ac98-removebg-preview.png'
import { HowItWorks } from './components/HowItWorks'
import { TheCode }    from './components/TheCode'
import { SiteFooter } from './components/SiteFooter'
import './App.css'
import './sections.css'

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    // Small twinkling stars
    const stars = Array.from({ length: 240 }, () => ({
      x:     Math.random(),
      y:     Math.random(),
      r:     Math.random() * 1.3 + 0.2,
      op:    Math.random() * 0.7 + 0.2,
      speed: Math.random() * 0.008 + 0.002,
      dir:   Math.random() > 0.5 ? 1 : -1,
    }))

    // Large bright accent stars with cross flare
    const bigStars = Array.from({ length: 10 }, () => ({
      x:     Math.random(),
      y:     Math.random(),
      r:     Math.random() * 1.8 + 1.2,
      op:    0.7 + Math.random() * 0.3,
      speed: 0.005 + Math.random() * 0.004,
      dir:   1,
    }))

    let animId = 0

    const draw = () => {
      const w = canvas.width
      const h = canvas.height

      ctx.fillStyle = '#060614'
      ctx.fillRect(0, 0, w, h)

      // Nebula — upper right purple
      const g1 = ctx.createRadialGradient(w * 0.78, h * 0.22, 0, w * 0.78, h * 0.22, w * 0.48)
      g1.addColorStop(0, 'rgba(90, 18, 175, 0.32)')
      g1.addColorStop(0.45, 'rgba(50, 10, 120, 0.14)')
      g1.addColorStop(1, 'transparent')
      ctx.fillStyle = g1
      ctx.fillRect(0, 0, w, h)

      // Nebula — lower left blue
      const g2 = ctx.createRadialGradient(w * 0.12, h * 0.72, 0, w * 0.12, h * 0.72, w * 0.38)
      g2.addColorStop(0, 'rgba(18, 40, 170, 0.22)')
      g2.addColorStop(1, 'transparent')
      ctx.fillStyle = g2
      ctx.fillRect(0, 0, w, h)

      // Nebula — center-right pink
      const g3 = ctx.createRadialGradient(w * 0.55, h * 0.45, 0, w * 0.55, h * 0.45, w * 0.3)
      g3.addColorStop(0, 'rgba(140, 30, 100, 0.1)')
      g3.addColorStop(1, 'transparent')
      ctx.fillStyle = g3
      ctx.fillRect(0, 0, w, h)

      // Twinkling stars
      for (const s of stars) {
        s.op += s.speed * s.dir
        if (s.op > 0.95) { s.op = 0.95; s.dir = -1 }
        if (s.op < 0.08) { s.op = 0.08; s.dir =  1 }
        ctx.beginPath()
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${s.op})`
        ctx.fill()
      }

      // Bright sparkle stars with cross flare
      for (const s of bigStars) {
        s.op += s.speed * s.dir
        if (s.op > 1)   { s.op = 1;   s.dir = -1 }
        if (s.op < 0.4) { s.op = 0.4; s.dir =  1 }
        const x = s.x * w, y = s.y * h
        ctx.strokeStyle = `rgba(200, 220, 255, ${s.op * 0.7})`
        ctx.lineWidth = 0.6
        ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x + 10, y); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x, y + 10); ctx.stroke()
        ctx.beginPath()
        ctx.arc(x, y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(240, 248, 255, ${s.op})`
        ctx.fill()
      }

      animId = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animId)
    }
  }, [])

  return (
    <div className="page">

      {/* Fixed starfield */}
      <canvas ref={canvasRef} className="space-canvas" />

      {/* Hero zone */}
      <div className="hero-zone">
        <div className="hero-sticky">

          <nav className="nav">
            <div className="nav-brand">
              <span className="nav-logo">PIXELCLAW</span>
              <span className="live-badge">LIVE</span>
            </div>
            <ul className="nav-links">
              <li><a href="https://x.com/PIXELCLAW_tech" target="_blank" rel="noreferrer">Twitter</a></li>
              <li><a href="https://pump.fun" target="_blank" rel="noreferrer">Pump.fun</a></li>
            </ul>
          </nav>

          <main className="hero">
            <div className="hero-copy">
              <div className="hero-tag">$PIXELCLAW · SOLANA</div>
              <h1 className="hero-title">
                The pixel claw<br />strikes itself.
              </h1>
              <p className="hero-sub">
                PixelClaw is an autonomous bot blazing through deep space —
                no crew, no multisig, no human commands. It harvests Pump.fun
                dev rewards, buys back $PIXELCLAW, and burns supply on autopilot.
              </p>

              <div className="stats">
                <div className="stat">
                  <span className="stat-value">0.05%</span>
                  <span className="stat-label">DEV REWARD / TRADE</span>
                </div>
                <div className="stat">
                  <span className="stat-value">0</span>
                  <span className="stat-label">$PIXELCLAW BURNED</span>
                </div>
                <div className="stat">
                  <span className="stat-value">0</span>
                  <span className="stat-label">SOL BOUGHT BACK</span>
                </div>
              </div>

              <div className="ca-bar">
                <span className="ca-label">CA</span>
                <span className="ca-value">TBA</span>
              </div>

              <button className="cta-btn">HOW IT WORKS ↓</button>
            </div>

            <div className="hero-ship">
              <img
                src={shipImg}
                alt="PIXELCLAW spaceship"
                className="pixel-ship"
              />
            </div>
          </main>

        </div>
      </div>

      {/* Sections */}
      <HowItWorks />
      <TheCode />
      <SiteFooter />

    </div>
  )
}

export default App
