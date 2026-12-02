import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Menu, X, Sparkles, MapPin, Volume2, VolumeX } from 'lucide-react'
import { sfx } from './sfx.js'

const navItems = [
  ['About', '#about'],
  ['Work', '#work'],
  ['Approach', '#approach'],
  ['Contact', '#contact'],
]

const SCRAMBLE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz0123456789!<>-_'

function randomisedText(value, resolvedCount) {
  return [...value].map((character, index) => {
    if (character === ' ' || character === '\n' || index < resolvedCount) return character
    return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
  }).join('')
}

function ScrambleText({ text, className = '' }) {
  const elementRef = useRef(null)
  const [displayText, setDisplayText] = useState(() => randomisedText(text, 0))

  useEffect(() => {
    const element = elementRef.current
    if (!element) return undefined

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || !('IntersectionObserver' in window)) {
      setDisplayText(text)
      return undefined
    }

    setDisplayText(randomisedText(text, 0))

    let intervalId
    let observer
    let started = false

    const begin = () => {
      if (started) return
      started = true
      let resolved = 0
      const step = Math.max(1, Math.ceil(text.length / 22))
      intervalId = window.setInterval(() => {
        resolved = Math.min(text.length, resolved + step)
        setDisplayText(randomisedText(text, resolved))
        if (resolved >= text.length) {
          window.clearInterval(intervalId)
          setDisplayText(text)
        }
      }, 55)
    }

    observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        begin()
        observer.disconnect()
      }
    }, { threshold: 0.15, rootMargin: '0px 0px -36px 0px' })
    observer.observe(element)

    return () => {
      observer?.disconnect()
      if (intervalId) window.clearInterval(intervalId)
    }
  }, [text])

  return (
    <span className={`scramble-wrap ${className}`} ref={elementRef}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{displayText}</span>
    </span>
  )
}

function RebelWordmark({ size = 'default' }) {
  return (
    <span className={`rebel-brand rebel-brand-${size}`}>
      <span className="rebel-r-box">R</span>
      <span className="rebel-rest-box">ebel-Dev</span>
    </span>
  )
}

function SoundToggle({ muted, onToggle, compact = false }) {
  return (
    <button
      type="button"
      className={`sfx-toggle ${compact ? 'sfx-toggle-compact' : ''} ${muted ? 'is-muted' : 'is-active'}`}
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
      aria-pressed={!muted}
      title={muted ? 'Enable SFX' : 'Mute SFX'}
    >
      {muted ? <VolumeX size={15} aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
      <span>{muted ? 'SFX OFF' : 'SFX ON'}</span>
    </button>
  )
}

function KnightIntroOverlay({ onComplete, muted, onToggleMute }) {
  const [phase, setPhase] = useState('duel')
  const [dockStyle, setDockStyle] = useState({})
  const heroBrandRef = useRef(null)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      onComplete()
      return undefined
    }

    document.body.style.overflow = 'hidden'

    // Synchronized SFX cues with knight animation keyframes (2.3s duel timeline)
    const sfxClash1 = window.setTimeout(() => sfx.playSwordClash(0.85), 820)
    const sfxClash2 = window.setTimeout(() => sfx.playSwordClash(1.15), 1480)
    const sfxDissolve = window.setTimeout(() => sfx.playEmberDissolve(), 1720)

    const t1 = window.setTimeout(() => {
      setPhase('reveal')
      sfx.playBrandReveal()
    }, 2450)

    const t2 = window.setTimeout(() => {
      const target = document.getElementById('header-brand-target')
      const source = heroBrandRef.current
      if (target && source) {
        const tRect = target.getBoundingClientRect()
        const sRect = source.getBoundingClientRect()
        const dx = (tRect.left + tRect.width / 2) - (sRect.left + sRect.width / 2)
        const dy = (tRect.top + tRect.height / 2) - (sRect.top + sRect.height / 2)
        const scale = Math.max(0.2, Math.min(0.45, tRect.width / Math.max(1, sRect.width)))
        setDockStyle({
          '--dock-x': `${dx}px`,
          '--dock-y': `${dy}px`,
          '--dock-scale': scale,
        })
      }
      setPhase('docking')
      sfx.playDockWhoosh()
    }, 4550)

    const t3 = window.setTimeout(() => {
      document.body.style.overflow = ''
      onComplete()
    }, 5550)

    return () => {
      document.body.style.overflow = ''
      window.clearTimeout(sfxClash1)
      window.clearTimeout(sfxClash2)
      window.clearTimeout(sfxDissolve)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [onComplete])

  const handleSkip = () => {
    sfx.playUiTick(540)
    document.body.style.overflow = ''
    onComplete()
  }

  return (
    <div
      className={`intro-overlay phase-${phase}`}
      role="dialog"
      aria-modal="true"
      aria-label="Rebel-Dev animated introduction"
    >
      <div className="intro-ambient-glow" aria-hidden="true" />

      {/* Stage 1: Stylized Minimalist Knights Duel */}
      <div className={`intro-stage-duel ${phase !== 'duel' ? 'stage-fade-out' : ''}`} aria-hidden="true">
        <svg className="duel-arena-svg" viewBox="0 0 680 280" fill="none">
          <defs>
            <radialGradient id="clashSpark" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="35%" stopColor="#ff2a4b" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#8b0015" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="bladeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9ca3af" />
              <stop offset="50%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#dc143c" />
            </linearGradient>
            <linearGradient id="crimsonCape" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e11d48" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </linearGradient>
          </defs>

          <line x1="90" y1="232" x2="590" y2="232" stroke="rgba(220,20,60,0.35)" strokeWidth="1.5" />
          <ellipse cx="340" cy="232" rx="180" ry="8" fill="rgba(220,20,60,0.12)" />

          {/* Victorious Crimson Knight (Left) */}
          <g className="knight-left">
            <path className="knight-cape" d="M235 112 C205 135, 192 178, 182 224 L232 224 Z" fill="url(#crimsonCape)" />
            <path d="M242 178 L232 230 M258 178 L272 230" stroke="#e5e7eb" strokeWidth="7" strokeLinecap="round" />
            <path d="M234 112 L268 112 L263 180 L239 180 Z" fill="#18181b" stroke="#dc143c" strokeWidth="2.2" />
            <path d="M244 122 L258 122 L255 154 L247 154 Z" fill="#dc143c" opacity="0.85" />
            <path d="M242 84 C242 72, 262 72, 262 84 L264 106 L240 106 Z" fill="#27272a" stroke="#f4f4f5" strokeWidth="2" />
            <path d="M248 91 L262 91" stroke="#ff2a4b" strokeWidth="3" strokeLinecap="round" />
            <path d="M246 74 C232 62, 216 68, 210 82 C224 78, 236 78, 248 76 Z" fill="#e11d48" />
            <g className="knight-left-arm">
              <path d="M262 122 L292 134" stroke="#e5e7eb" strokeWidth="6.5" strokeLinecap="round" />
              <line x1="288" y1="122" x2="298" y2="146" stroke="#dc143c" strokeWidth="4" strokeLinecap="round" />
              <polygon points="294,130 374,96 378,101 296,138" fill="url(#bladeGrad)" />
            </g>
          </g>

          {/* Fallen Knight (Right) */}
          <g className="knight-right">
            <path d="M422 178 L410 230 M438 178 L452 230" stroke="#9ca3af" strokeWidth="7" strokeLinecap="round" />
            <path d="M414 114 L446 114 L442 180 L418 180 Z" fill="#1f1f23" stroke="#71717a" strokeWidth="2" />
            <path d="M418 85 C418 73, 438 73, 438 85 L440 107 L416 107 Z" fill="#27272a" stroke="#a1a1aa" strokeWidth="2" />
            <path d="M418 92 L431 92" stroke="#a1a1aa" strokeWidth="2.5" strokeLinecap="round" />
            <g className="knight-right-arm">
              <path d="M416 124 L386 135" stroke="#9ca3af" strokeWidth="6.5" strokeLinecap="round" />
              <line x1="382" y1="123" x2="391" y2="147" stroke="#71717a" strokeWidth="4" strokeLinecap="round" />
              <polygon points="386,131 312,98 309,103 384,138" fill="#d4d4d8" />
            </g>
          </g>

          <g className="clash-burst">
            <circle cx="342" cy="112" r="34" fill="url(#clashSpark)" />
            <line x1="316" y1="88" x2="368" y2="136" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="366" y1="86" x2="318" y2="138" stroke="#ff2a4b" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          <g className="ember-particles">
            <circle cx="425" cy="145" r="3" fill="#ff2a4b" className="ember e1" />
            <circle cx="438" cy="125" r="2.5" fill="#fb7185" className="ember e2" />
            <circle cx="415" cy="165" r="3.5" fill="#dc143c" className="ember e3" />
            <circle cx="445" cy="155" r="2" fill="#fda4af" className="ember e4" />
            <circle cx="430" cy="105" r="2.8" fill="#e11d48" className="ember e5" />
            <circle cx="452" cy="135" r="2.2" fill="#ff2a4b" className="ember e6" />
          </g>
        </svg>
        <span className="duel-caption">FORGED IN DISCIPLINE</span>
      </div>

      {/* Stage 2 & 3: Apple-style Glossy Crimson Rebel-Dev + Aayan Baber */}
      <div
        className={`intro-brand-showcase ${phase === 'reveal' || phase === 'docking' ? 'is-active' : ''} ${phase === 'docking' ? 'is-docking' : ''}`}
        style={dockStyle}
      >
        <div className="apple-gloss-card" ref={heroBrandRef}>
          <div className="apple-specular-sweep" aria-hidden="true" />
          <div className="intro-hero-logo">
            <span className="intro-r-tile">R</span>
            <span className="intro-ebel-tile">ebel-Dev</span>
          </div>
        </div>
        <p className="intro-subname">AAYAN BABER</p>
      </div>

      <div className="intro-controls-bar">
        <SoundToggle muted={muted} onToggle={onToggleMute} />
        <button type="button" className="intro-skip-btn" onClick={handleSkip}>
          Skip Intro
        </button>
      </div>
    </div>
  )
}

function TypewriterIntro({ startTyping }) {
  const phrase = '“Hey, I am Aayan Baber.”'
  const [visibleText, setVisibleText] = useState('')

  useEffect(() => {
    if (!startTyping) return undefined

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisibleText(phrase)
      return undefined
    }

    let index = 0
    const timer = window.setInterval(() => {
      index += 1
      const nextSlice = phrase.slice(0, index)
      setVisibleText(nextSlice)
      const ch = phrase[index - 1]
      if (ch && ch !== ' ') {
        sfx.playTypeTick()
      }

      if (index >= phrase.length) window.clearInterval(timer)
    }, 80)

    return () => window.clearInterval(timer)
  }, [startTyping])

  return (
    <div className="hero-identity-block">
      <h1 className="hero-title" id="hero-heading">
        <span className="typewriter-text" aria-hidden="true">
          {visibleText || '\u00A0'}
        </span>
        <span className="sr-only">{phrase}</span>
      </h1>
      <p className="hero-location">
        <MapPin size={14} aria-hidden="true" />
        <span>Pakistan, Islamabad</span>
      </p>
    </div>
  )
}

function DriftSwitch({ theme, onToggleTheme }) {
  const [drifting, setDrifting] = useState(false)
  const timers = useRef([])
  const lastTriggerRef = useRef(0)

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), [])

  const triggerSwitch = (event) => {
    if (event) {
      event.stopPropagation()
    }
    const now = Date.now()
    if (drifting || now - lastTriggerRef.current < 450) return
    lastTriggerRef.current = now

    setDrifting(true)
    sfx.playTyreDrift()

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      onToggleTheme()
      setDrifting(false)
      return
    }
    timers.current.push(window.setTimeout(() => {
      onToggleTheme()
    }, 260))
    timers.current.push(window.setTimeout(() => {
      setDrifting(false)
    }, 950))
  }

  return (
    <button
      className={`drift-switch ${drifting ? 'is-drifting' : ''}`}
      type="button"
      onClick={triggerSwitch}
      onPointerUp={(e) => {
        if (e.pointerType === 'touch') {
          e.preventDefault()
          triggerSwitch(e)
        }
      }}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      aria-pressed={theme === 'light'}
      title={`Drift into ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      <span className="drift-smoke smoke-one" />
      <span className="drift-smoke smoke-two" />
      <span className="drift-smoke smoke-three" />
      <svg className="drift-tyre" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="21" className="tyre-outer" />
        <circle cx="24" cy="24" r="15.5" className="tyre-sidewall" />
        <circle cx="24" cy="24" r="10.5" className="tyre-rim" />
        <circle cx="24" cy="24" r="4" className="tyre-hub" />
        <g className="tyre-tread">
          <path d="M21 3.5 23 9 M27 3.5 25 9 M4.8 17.5 10 19.5 M3.5 24 9 24 M4.8 30.5 10 28.5 M21 44.5 23 39 M27 44.5 25 39 M43.2 17.5 38 19.5 M44.5 24 39 24 M43.2 30.5 38 28.5" />
        </g>
      </svg>
      <span className="drift-caption">{theme === 'dark' ? 'DAY SHIFT' : 'NIGHT SHIFT'}</span>
    </button>
  )
}

function Header({ theme, onToggleTheme, introDone, muted, onToggleMute }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    if (!menuOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  return (
    <header className="site-header">
      <a
        id="header-brand-target"
        className={`wordmark ${introDone ? 'brand-landed' : 'brand-pending'}`}
        href="#top"
        onClick={() => {
          sfx.playUiTick(660)
          closeMenu()
        }}
        aria-label="Rebel-Dev home"
      >
        <RebelWordmark size="header" />
      </a>

      <div className="header-mobile-controls">
        <SoundToggle muted={muted} onToggle={onToggleMute} compact />
        <div className="mobile-wheel-slot">
          <DriftSwitch theme={theme} onToggleTheme={onToggleTheme} />
        </div>
        <button
          className="menu-toggle"
          type="button"
          onClick={() => {
            sfx.playUiTick(580)
            setMenuOpen(!menuOpen)
          }}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <nav id="primary-navigation" className={`nav-links ${menuOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
        {navItems.map(([label, href]) => (
          <a
            key={label}
            href={href}
            onMouseEnter={() => sfx.playUiTick(740)}
            onClick={() => {
              sfx.playUiTick(620)
              closeMenu()
            }}
          >
            {label}
          </a>
        ))}
        <div className="desktop-sfx-slot">
          <SoundToggle muted={muted} onToggle={onToggleMute} compact />
        </div>
        <div className="desktop-wheel-slot">
          <DriftSwitch theme={theme} onToggleTheme={onToggleTheme} />
        </div>
        <a
          className="nav-cta"
          href="#contact"
          onMouseEnter={() => sfx.playUiTick(780)}
          onClick={() => {
            sfx.playUiTick(640)
            closeMenu()
          }}
        >
          Let's talk <ArrowUpRight size={15} />
        </a>
      </nav>
    </header>
  )
}

function SectionLabel({ number, children }) {
  return (
    <div className="section-label">
      <span>{number}</span>
      <span className="label-line" />
      <span>{children}</span>
    </div>
  )
}

function Hero({ introDone }) {
  return (
    <section className="hero section-shell" id="top" aria-labelledby="hero-heading">
      <div className="hero-orbit orbit-one" />
      <div className="hero-orbit orbit-two" />
      <div className="hero-content">
        <div className="eyebrow"><span className="status-dot" /> WEB DEVELOPER · REBEL-DEV</div>
        <TypewriterIntro startTyping={introDone} />
        <p className="hero-tagline">Driven by ambition, built with precision, and shaped through minimalist craft.</p>
        <p className="hero-copy">
          I am an ambitious, passionate, and hardworking Web Developer dedicated to crafting
          minimalist digital experiences where fluid transitions, purposeful motion, and
          high-caliber typography come together seamlessly.
        </p>
        <div className="hero-actions">
          <a
            className="button button-light"
            href="#work"
            onMouseEnter={() => sfx.playUiTick(760)}
            onClick={() => sfx.playUiTick(600)}
          >
            Explore my work <ArrowUpRight size={17} />
          </a>
          <a
            className="text-link"
            href="#contact"
            onMouseEnter={() => sfx.playUiTick(720)}
            onClick={() => sfx.playUiTick(580)}
          >
            Get in touch <ArrowRight size={16} />
          </a>
        </div>
      </div>
      <div className="hero-bottom">
        <span>MINIMALISM · MOTION · TYPOGRAPHY</span>
        <a href="#about" onClick={() => sfx.playUiTick(540)} aria-label="Scroll to about section"><ArrowDown size={17} /></a>
        <span>ISLAMABAD, PAKISTAN</span>
      </div>
    </section>
  )
}

function About() {
  return (
    <section className="content-section section-shell reveal" id="about" aria-labelledby="about-heading">
      <SectionLabel number="01">A LITTLE ABOUT ME</SectionLabel>
      <div className="about-grid">
        <h2 id="about-heading"><ScrambleText text="Ambition meets" /><br /><span><ScrambleText text="minimalist" /></span><br />precision.</h2>
        <div className="about-copy">
          <p className="large-copy">
            I'm Aayan Baber — the ambitious, hardworking Web Developer behind Rebel-Dev,
            passionate about turning bold ideas into clean, minimalist digital experiences.
          </p>
          <p>
            I believe great interfaces whisper rather than shout. Every layout I build is
            rooted in visual restraint, silky-smooth transitions, and carefully selected,
            high-quality typography that guides the eye effortlessly across every screen.
          </p>
          <p>
            Relentless about craft and continuous growth, I treat every line of code as an
            opportunity to engineer faster, sharper, and more memorable web experiences.
          </p>
        </div>
      </div>
    </section>
  )
}

function Work() {
  return (
    <section className="content-section section-shell reveal" id="work" aria-labelledby="work-heading">
      <SectionLabel number="02">SELECTED WORK</SectionLabel>
      <div className="section-heading-row">
        <h2 id="work-heading"><ScrambleText text="Ideas into" /><br /><span><ScrambleText text="experiences." /></span></h2>
        <p>A considered collection of things I've built.<br />More projects will appear here as they take shape.</p>
      </div>

      <article
        className="work-feature crimson-tile"
        aria-label="Rebel-Dev portfolio project"
        onMouseEnter={() => sfx.playUiTick(520)}
      >
        <div className="work-art" aria-hidden="true">
          <div className="art-window crimson-tile-inner">
            <div className="window-bar"><i /><i /><i /><span>REBEL-DEV · PORTFOLIO</span></div>
            <div className="art-center">
              <span className="art-kicker">A DIGITAL EXPERIENCE</span>
              <strong>Made to<br /><em>matter.</em></strong>
              <div className="art-pill">Rebel-Dev Flagship <ArrowUpRight size={13} /></div>
            </div>
            <div className="art-index">PROJECT / 001</div>
          </div>
        </div>
        <div className="work-caption">
          <div>
            <span className="project-type">PERSONAL PROJECT · IN PROGRESS</span>
            <h3>A place for ambitious ideas to take shape.</h3>
            <p>The flagship build: engineering Rebel-Dev with crimson aesthetics, refined typography, and fluid transitions from the first line of code.</p>
          </div>
          <span className="project-number">01 / 01</span>
        </div>
      </article>
      <p className="honesty-note"><Sparkles size={15} /> New work will be added here as real projects are completed.</p>
    </section>
  )
}

function Approach() {
  const principles = [
    ['01', 'Purposeful minimalism', 'Stripping away noise so strong structure, high-quality fonts, and clear hierarchy take center stage.'],
    ['02', 'Silky-smooth motion', 'Intentional transitions and tactile micro-interactions that make every scroll and click feel alive.'],
    ['03', 'Relentless execution', 'Hardworking engineering focused on speed, responsiveness, and uncompromising attention to detail.'],
  ]

  return (
    <section className="content-section section-shell reveal" id="approach" aria-labelledby="approach-heading">
      <SectionLabel number="03">HOW I THINK</SectionLabel>
      <div className="section-heading-row approach-heading">
        <h2 id="approach-heading"><ScrambleText text="Minimal in feel." /><br /><span><ScrambleText text="Relentless underneath." /></span></h2>
        <p>My approach to building for the web.</p>
      </div>
      <div className="principle-list">
        {principles.map(([number, title, description], idx) => (
          <article
            className="principle crimson-tile-row"
            key={number}
            onMouseEnter={() => sfx.playUiTick(560 + idx * 55)}
          >
            <span className="principle-number">{number}</span>
            <h3>{title}</h3>
            <p>{description}</p>
            <ArrowUpRight className="principle-arrow" size={19} aria-hidden="true" />
          </article>
        ))}
      </div>
    </section>
  )
}

function Contact() {
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef(null)
  const email = 'aayanbaber69@gmail.com'

  useEffect(() => () => {
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
  }, [])

  const handleCopyEmail = async () => {
    sfx.playUiTick(780)
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      if (copyTimer.current) window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="contact-section section-shell reveal" id="contact" aria-labelledby="contact-heading">
      <SectionLabel number="04">HAVE SOMETHING IN MIND?</SectionLabel>
      <div className="contact-inner">
        <p className="contact-eyebrow">THE NEXT GOOD THING STARTS WITH AN IDEA.</p>
        <h2 id="contact-heading">Let's make<br /><span><ScrambleText text="it happen." /></span></h2>
        <p className="contact-copy">Have an idea, a question, or a project you'd like to discuss? I'd be glad to hear about it.</p>
        <div className="contact-actions">
          <a
            className="contact-email crimson-pill"
            href={`mailto:${email}`}
            onMouseEnter={() => sfx.playUiTick(720)}
            onClick={() => sfx.playUiTick(620)}
          >
            {email} <ArrowUpRight size={17} />
          </a>
          <button
            type="button"
            className="copy-email-btn crimson-pill"
            onClick={handleCopyEmail}
            aria-label="Copy email address to clipboard"
          >
            {copied ? 'Copied' : 'Copy address'}
          </button>
        </div>
        <p className="contact-response" role="status" aria-live="polite">
          {copied ? 'Email address copied to clipboard.' : 'Based in Islamabad, Pakistan — always open to ambitious builds.'}
        </p>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="site-footer section-shell">
      <a className="wordmark footer-wordmark" href="#top" onClick={() => sfx.playUiTick(640)} aria-label="Rebel-Dev top">
        <RebelWordmark size="footer" />
      </a>
      <span>Designed & built with intention.</span>
      <a href="#top" className="back-top" onClick={() => sfx.playUiTick(700)}>BACK TO TOP ↑</a>
      <span className="copyright">© {new Date().getFullYear()} AAYAN BABER · REBEL-DEV</span>
    </footer>
  )
}

export default function App() {
  const [theme, setTheme] = useState('dark')
  const [introDone, setIntroDone] = useState(false)
  const [muted, setMuted] = useState(false)

  // Unlock Web Audio context on first user pointer/keyboard gesture (browser autoplay policy)
  useEffect(() => {
    const unlockAudio = () => {
      sfx.init()
    }
    window.addEventListener('pointerdown', unlockAudio, { passive: true })
    window.addEventListener('keydown', unlockAudio, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', unlockAudio)
      window.removeEventListener('keydown', unlockAudio)
    }
  }, [])

  const toggleMute = () => {
    const nextMuted = !muted
    setMuted(nextMuted)
    sfx.setMuted(nextMuted)
    if (!nextMuted) {
      window.setTimeout(() => sfx.playUiTick(740), 20)
    }
  }

  useEffect(() => {
    const items = document.querySelectorAll('.reveal')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'))
      return undefined
    }
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          activeObserver.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -45px 0px' })
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const themeColor = document.querySelector('meta[name="theme-color"]')
    if (themeColor) themeColor.setAttribute('content', theme === 'dark' ? '#09090b' : '#ffffff')
  }, [theme])

  return (
    <div className={`app-shell theme-${theme}`}>
      {!introDone && (
        <KnightIntroOverlay
          onComplete={() => setIntroDone(true)}
          muted={muted}
          onToggleMute={toggleMute}
        />
      )}
      <Header
        theme={theme}
        introDone={introDone}
        muted={muted}
        onToggleMute={toggleMute}
        onToggleTheme={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
      />
      <main>
        <Hero introDone={introDone} />
        <About />
        <Work />
        <Approach />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
