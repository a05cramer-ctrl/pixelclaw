import { useEffect, useRef } from 'react'
import robotVideo from './hf_20260301_115206_4445caf1-8823-4b70-b170-7a5c1f90dea4.mp4'
import { HowItWorks } from './components/HowItWorks'
import { TheCode }    from './components/TheCode'
import { SiteFooter } from './components/SiteFooter'
import './App.css'
import './sections.css'

const CLIP_DURATION = 4
const EASE          = 0.08

function App() {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    let rafId          = 0
    let targetProgress = 0
    let smoothProgress = 0
    let isSeeking      = false

    const onSeeking = () => { isSeeking = true }
    const onSeeked  = () => { isSeeking = false }
    video.addEventListener('seeking', onSeeking)
    video.addEventListener('seeked',  onSeeked)

    const tick = () => {
      smoothProgress += (targetProgress - smoothProgress) * EASE
      if (!isSeeking && video.duration) {
        const clipped = Math.min(CLIP_DURATION, video.duration)
        const desired = smoothProgress * clipped
        if (Math.abs(desired - video.currentTime) > 0.01) {
          isSeeking = true
          video.currentTime = desired
        }
      }
      rafId = requestAnimationFrame(tick)
    }

    // Drive from TOTAL page scroll — arm moves through every section
    const handleScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      targetProgress  = maxScroll > 0 ? Math.min(1, window.scrollY / maxScroll) : 0
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    rafId = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      cancelAnimationFrame(rafId)
      video.removeEventListener('seeking', onSeeking)
      video.removeEventListener('seeked',  onSeeked)
    }
  }, [])

  return (
    <div className="page">

      {/* ── Fixed video — always in background ── */}
      <video
        ref={videoRef}
        className="video-bg"
        src={robotVideo}
        muted
        playsInline
        preload="auto"
      />

      {/* ── Hero scroll zone ── */}
      {/* Tall so the arm moves dramatically while the headline is visible */}
      <div className="hero-zone">
        <div className="hero-sticky">

          <nav className="nav">
            <div className="nav-brand">
              <span className="nav-logo">ONECLAW</span>
              <span className="live-badge">LIVE</span>
            </div>
            <ul className="nav-links">
              <li><a href="https://x.com/ONECLAW_tech" target="_blank" rel="noreferrer">Twitter</a></li>
              <li><a href="https://pump.fun" target="_blank" rel="noreferrer">Pump.fun</a></li>
            </ul>
          </nav>

            <main className="hero">
              <h1 className="hero-title">
                The claw that<br />runs itself.
              </h1>
              <p className="hero-sub">
                OneClaw is an autonomous bot that runs a Pump.fun memecoin —
                no team, no multisig, no human decisions. It collects dev
                rewards on every trade, buys back $ONECLAW from the bonding
                curve, and burns supply on its own.
              </p>

              <div className="stats">
                <div className="stat">
                  <span className="stat-value">0.05%</span>
                  <span className="stat-label">DEV REWARD PER TRADE</span>
                </div>
                <div className="stat">
                  <span className="stat-value">0</span>
                  <span className="stat-label">$ONECLAW BURNED</span>
                </div>
                <div className="stat">
                  <span className="stat-value">0</span>
                  <span className="stat-label">SOL BOUGHT BACK</span>
                </div>
              </div>

              {/* CA — replace the value below after launch */}
              <div className="ca-bar">
                <span className="ca-label">CA</span>
                <span className="ca-value">TBA</span>
              </div>

              <button className="cta-btn">See how it works ↓</button>
            </main>

        </div>
      </div>

      {/* ── Content sections — stack on top of the fixed video ── */}
      <HowItWorks />
      <TheCode />
      <SiteFooter />

    </div>
  )
}

export default App
