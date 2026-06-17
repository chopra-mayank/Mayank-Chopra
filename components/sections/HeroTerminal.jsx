'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { gsap } from '@/lib/gsap'
import profile from '@/data/profile.json'
import content from '@/data/content.json'
import styles from '@/styles/sections/HeroTerminal.module.css'

const AsciiHead = dynamic(() => import('@/components/three/AsciiHead'), { ssr: false })

function goIdx(idx) {
  const main = document.querySelector('main')
  if (main) main.scrollTo({ top: idx * window.innerHeight, behavior: 'smooth' })
}

// Command-palette destinations (section indices match app/page.js)
const COMMANDS = [
  { label: 'About',        hint: 'cd ~/about',        run: () => goIdx(2) },
  { label: 'Projects',     hint: 'cd ~/projects',     run: () => goIdx(3) },
  { label: 'Experience',   hint: 'cd ~/experience',   run: () => goIdx(5) },
  { label: 'Publications', hint: 'cd ~/writing',      run: () => goIdx(6) },
  { label: 'Contact',      hint: 'mailto:' + profile.email, run: () => { window.location.href = `mailto:${profile.email}` } },
]

const USER = profile.name.first.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user'

function HeroTerminal() {
  const windowRef = useRef(null)
  const [lines, setLines]         = useState([])
  const [progress, setProgress]   = useState(-1)   // -1 = not started
  const [rendered, setRendered]   = useState(false)
  const [done, setDone]           = useState(false)
  const [clock, setClock]         = useState('')
  const [paletteOpen, setPalette] = useState(false)

  // live clock
  useEffect(() => {
    const fmt = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
    setClock(fmt())
    const id = setInterval(() => setClock(fmt()), 1000)
    return () => clearInterval(id)
  }, [])

  // ⌘K / Ctrl+K + Esc
  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(o => !o) }
      else if (e.key === 'Escape') setPalette(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // entrance
  useEffect(() => {
    const t = gsap.fromTo(windowRef.current, { opacity: 0, y: 26, scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'power3.out' })
    return () => t.kill()
  }, [])

  // typed boot sequence
  useEffect(() => {
    let cancelled = false
    const sleep = (ms) => new Promise(r => setTimeout(r, ms))

    const SEQUENCE = [
      { kind: 'comment', text: `// ${profile.name.full} — ${profile.roles.short}` },
      { kind: 'cmd', cmd: 'whoami',        out: [profile.roles.short] },
      { kind: 'cmd', cmd: 'cat role.txt',  out: [profile.roles.detailed] },
      { kind: 'cmd', cmd: 'cat about.txt', out: [profile.tagline] },
      { kind: 'cmd', cmd: 'ls socials/',   out: [profile.socials.map(s => s.label.toLowerCase() + '.url').join('   ')] },
      { kind: 'render', cmd: 'open hero --3d' },
    ]

    async function typeCmd(cmd) {
      setLines(l => [...l, { kind: 'cmd', text: '' }])
      let cur = ''
      for (const ch of cmd) {
        if (cancelled) return
        cur += ch
        setLines(l => { const c = [...l]; c[c.length - 1] = { kind: 'cmd', text: cur }; return c })
        await sleep(36)
      }
      await sleep(230)
    }

    async function run() {
      await sleep(900)
      for (const step of SEQUENCE) {
        if (cancelled) return
        if (step.kind === 'comment') { setLines(l => [...l, step]); await sleep(380); continue }
        await typeCmd(step.cmd)
        if (step.kind === 'render') {
          setProgress(0)
          for (let p = 0; p <= 100; p += 4) { if (cancelled) return; setProgress(p); await sleep(26) }
          setRendered(true)
          setLines(l => [...l, { kind: 'ok', text: '✓ wireframe head rendered · drag to rotate' }])
          await sleep(220)
        } else {
          for (const o of step.out) { if (cancelled) return; setLines(l => [...l, { kind: 'out', text: o }]); await sleep(120) }
          await sleep(280)
        }
      }
      if (!cancelled) setDone(true)
    }
    run()
    return () => { cancelled = true }
  }, [])

  const bar = progress >= 0
    ? `[${'█'.repeat(Math.round(progress / 5))}${'░'.repeat(20 - Math.round(progress / 5))}] ${progress}%${progress < 100 ? ' rendering…' : ''}`
    : ''

  return (
    <section className={styles.stage}>
      <div className={styles.desktopGrid} aria-hidden />

      <div ref={windowRef} className={styles.window}>
        <div className={styles.scanlines} aria-hidden />

        {/* Title bar */}
        <div className={styles.titleBar}>
          <div className={styles.dots}>
            <span className={`${styles.dot} ${styles.dotR}`} />
            <span className={`${styles.dot} ${styles.dotY}`} />
            <span className={`${styles.dot} ${styles.dotG}`} />
          </div>
          <span className={styles.winTitle}>{USER}@portfolio: ~/{USER} — zsh</span>
          <span className={styles.winClock}>{clock}</span>
        </div>

        {/* Body */}
        <div className={styles.body}>
          {/* Terminal */}
          <div className={styles.terminal}>
            {lines.map((ln, i) => {
              if (ln.kind === 'comment') return <div key={i} className={`${styles.line} ${styles.comment}`}>{ln.text}</div>
              if (ln.kind === 'cmd')     return <div key={i} className={styles.line}><span className={styles.prompt}>$</span><span className={styles.cmdText}>{ln.text}</span></div>
              if (ln.kind === 'ok')      return <div key={i} className={`${styles.line} ${styles.ok}`}>{ln.text}</div>
              return <div key={i} className={styles.line}><span className={styles.outArrow}>&gt;</span><span className={styles.out}>{ln.text}</span></div>
            })}

            {progress >= 0 && progress < 100 && <div className={`${styles.line} ${styles.progress}`}>{bar}</div>}

            {done && (
              <>
                <div className={styles.cursorLine}>
                  <span className={styles.prompt}>$</span>
                  <span className={styles.block} />
                </div>
                <p className={styles.hint}>
                  press <span className={styles.kbd}>⌘ K</span> <span style={{ opacity: 0.6 }}>/</span> <span className={styles.kbd}>Ctrl K</span> for commands
                </p>
              </>
            )}
          </div>

          {/* Render panel */}
          <div className={styles.renderPanel}>
            <div className={`${styles.ascii} ${rendered ? styles.asciiOn : ''}`}>
              {rendered && <AsciiHead />}
            </div>
            {progress >= 0 && progress < 100 && <div className={styles.renderScan} aria-hidden />}
            <div className={styles.renderCaption}>{rendered ? 'render/head.mesh' : 'awaiting --3d'}</div>
          </div>
        </div>

        {/* Status bar */}
        <div className={styles.statusBar}>
          <span className={styles.stOnline}>
            <span className={styles.stDot} />
            {content.hero.availableLabel}
          </span>
          <span className={styles.stName}>{profile.name.full}</span>
          <span className={styles.stRight}>
            <span style={{ color: '#3a5c4a' }}>UTF-8 · main</span>
            <button className={styles.scrollBtn} onClick={() => goIdx(1)} aria-label="Scroll to next section">
              scroll <span className={styles.scrollArrow}>↓</span>
            </button>
          </span>
        </div>
      </div>

      {paletteOpen && <CommandPalette onClose={() => setPalette(false)} />}
    </section>
  )
}

function CommandPalette({ onClose }) {
  const [query, setQuery]   = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)

  const filtered = COMMANDS.filter(c =>
    c.label.toLowerCase().includes(query.toLowerCase()) ||
    c.hint.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => { inputRef.current?.focus() }, [])
  useEffect(() => { setActive(0) }, [query])

  function onKeyDown(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(a + 1, filtered.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(a - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); const c = filtered[active]; if (c) { onClose(); c.run() } }
  }

  return (
    <div className={styles.paletteOverlay} onClick={onClose}>
      <div className={styles.palette} onClick={e => e.stopPropagation()}>
        <div className={styles.paletteInputRow}>
          <span className={styles.palettePrompt}>$</span>
          <input
            ref={inputRef}
            className={styles.paletteInput}
            placeholder="type a command…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </div>
        <div className={styles.paletteList}>
          {filtered.length === 0 && <div className={styles.paletteItem}>no matches</div>}
          {filtered.map((c, i) => (
            <div
              key={c.label}
              className={`${styles.paletteItem} ${i === active ? styles.paletteActive : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => { onClose(); c.run() }}
            >
              <span>{c.label}</span>
              <span className={styles.paletteHintText}>{c.hint}</span>
            </div>
          ))}
        </div>
        <div className={styles.paletteFoot}>
          <span>↑↓ navigate</span><span>⏎ run</span><span>esc close</span>
        </div>
      </div>
    </div>
  )
}

export default HeroTerminal
