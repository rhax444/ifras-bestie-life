import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Gift } from 'lucide-react'
import { useGame } from '../../store/useGame'
import { FINALE, FRIEND_NAME } from '../../config/gameConfig'

function FallingHearts() {
  const items = Array.from({ length: 18 })
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((_, i) => (
        <motion.span
          key={i}
          className="absolute text-xl"
          style={{ left: `${(i * 53) % 100}%`, top: '-5%' }}
          animate={{ y: ['0vh', '110vh'], x: [0, (i % 2 ? 30 : -30), 0], rotate: [0, 180] }}
          transition={{ duration: 8 + (i % 5), repeat: Infinity, delay: i * 0.6, ease: 'linear' }}
        >
          {['💗', '✨', '💖', '🌸', '⭐'][i % 5]}
        </motion.span>
      ))}
    </div>
  )
}

// Sealed envelope -> flap opens -> letter slides out -> unfolds into the full letter
function Envelope({ onOpened }) {
  const [stage, setStage] = useState('sealed') // sealed | opening
  // the flap stays in front while it swings up, then tucks behind the letter once it's past upright
  const [flapBehind, setFlapBehind] = useState(false)
  // nudge the envelope down while the letter rises out of it, so the pair stays centred on screen
  const [drop] = useState(() => Math.round(Math.min(window.innerWidth * 0.56, 250) * 0.4))
  const open = () => {
    if (stage !== 'sealed') return
    setStage('opening')
    setTimeout(() => setFlapBehind(true), 300)
    setTimeout(onOpened, 2100)
  }
  useEffect(() => {
    const t = setTimeout(open, 5000) // opens by itself if she doesn't tap
    return () => clearTimeout(t)
  })
  const opening = stage === 'opening'
  return (
    <motion.div
      className="relative flex flex-col items-center"
      initial={{ y: 160, opacity: 0, rotate: -6, scale: 0.7 }}
      animate={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
      exit={{ y: 60, opacity: 0, scale: 0.9, transition: { duration: 0.5 } }}
      transition={{ type: 'spring', stiffness: 70, damping: 12 }}
    >
      <motion.button
        type="button"
        onClick={open}
        aria-label="Open your letter"
        className="relative block h-[min(56vw,250px)] w-[min(84vw,370px)] outline-none"
        style={{ perspective: 900 }}
        animate={opening ? { y: drop, rotate: 0 } : { y: [0, -8, 0], rotate: [0, -1.2, 1.2, 0] }}
        transition={opening ? { duration: 0.9, ease: 'easeInOut' } : { repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
      >
        {/* back of the envelope */}
        <div className="absolute inset-0 rounded-[18px] shadow-[0_18px_40px_rgba(58,42,79,0.35)]" style={{ zIndex: 0, background: 'linear-gradient(160deg, #ffc2d8, #f59bbf)' }} />
        {/* the letter peeking out */}
        <motion.div
          className="letter-paper absolute inset-x-[7%] top-[8%] h-[80%] rounded-xl border-2 border-white shadow-md"
          style={{ zIndex: 2 }}
          initial={{ y: 0 }}
          // rises all the way out: its bottom edge ends just above the pocket, in front of the open flap
          animate={opening ? { y: '-102%' } : { y: 0 }}
          transition={{ delay: 0.5, duration: 1.1, ease: [0.3, 0.8, 0.3, 1] }}
        >
          <div className="px-4 pt-3 text-left text-2xl text-[#e5739d]" style={{ fontFamily: 'Caveat, cursive' }}>{FINALE.letterGreeting}</div>
          <div className="mx-4 mt-1 space-y-2">{[90, 75, 82].map((w) => <div key={w} className="h-1.5 rounded bg-[#e7dcff]" style={{ width: `${w}%` }} />)}</div>
        </motion.div>
        {/* front pocket */}
        <div className="absolute inset-0 rounded-[18px]" style={{ zIndex: 3, background: 'linear-gradient(200deg, #ffd3e3, #f7a8c4)', clipPath: 'polygon(0 2%, 50% 64%, 100% 2%, 100% 100%, 0 100%)' }} />
        <div className="absolute inset-x-0 bottom-3 z-[3] text-center text-3xl font-bold text-white drop-shadow-[0_2px_0_rgba(201,86,127,0.6)]" style={{ fontFamily: 'Caveat, cursive' }}>{FINALE.envelopeLabel}</div>
        {/* flap */}
        <motion.div
          className="absolute inset-x-0 top-0 h-[62%] origin-top"
          style={{ transformStyle: 'preserve-3d', zIndex: flapBehind ? 1 : 4 }}
          animate={opening ? { rotateX: 180 } : { rotateX: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        >
          <div className="h-full w-full rounded-t-[18px]" style={{ background: 'linear-gradient(180deg, #ffb3cf, #f07aa8)', clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }} />
        </motion.div>
        {/* wax seal */}
        <motion.div
          className="absolute left-1/2 top-[52%] z-[5] grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-2xl shadow-[0_4px_0_#a8436a,0_6px_14px_rgba(0,0,0,0.25)]"
          style={{ background: 'radial-gradient(circle at 35% 30%, #ff8fb8, #d9497f)' }}
          animate={opening ? { scale: 0, opacity: 0, rotate: 90 } : { scale: [1, 1.08, 1] }}
          transition={opening ? { duration: 0.35 } : { repeat: Infinity, duration: 1.4 }}
        >
          💗
        </motion.div>
      </motion.button>
      {!opening && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: [0.5, 1, 0.5] }} transition={{ delay: 1, duration: 2, repeat: Infinity }} className="mt-6 rounded-full bg-white/85 px-4 py-1.5 text-sm font-semibold text-[#8f74d6]">
          {FINALE.envelopeHint}
        </motion.p>
      )}
    </motion.div>
  )
}

function Letter() {
  const restart = useGame((s) => s.restart)
  const enterGarden = useGame((s) => s.enterGarden)
  const seen = useGame((s) => s.letterSeen)
  const [open, setOpen] = useState(seen)
  const [instant, setInstant] = useState(seen)
  const [showEnd, setShowEnd] = useState(seen)
  const paper = useRef()
  const paras = useRef([])
  const closing = useRef()
  const n = FINALE.letterParagraphs.length
  const STEP = 1.5 // seconds between paragraphs
  const total = 0.9 + n * STEP
  // gently scroll so each paragraph is in view as it appears (long letter on small screens)
  useEffect(() => {
    if (!open || instant) return
    const follow = (el) => {
      const box = paper.current
      if (!box || !el) return
      const target = el.offsetTop + el.offsetHeight - box.clientHeight + 28
      if (target > box.scrollTop) box.scrollTo({ top: target, behavior: 'smooth' })
    }
    // the letter mounts after the envelope's 0.5s exit, so look each paragraph up when its timer fires
    const timers = Array.from({ length: n + 1 }).map((_, i) => setTimeout(() => follow(i < n ? paras.current[i] : closing.current), (0.5 + 0.9 + i * STEP + 0.3) * 1000))
    timers.push(setTimeout(() => setShowEnd(true), (total + 1.7) * 1000))
    return () => timers.forEach(clearTimeout)
  }, [open, instant, total, n])
  // tapping the letter shows all of it at once
  const revealAll = () => { if (!instant) { setInstant(true); setShowEnd(true) } }
  const d = (i) => (instant ? 0 : 0.9 + i * STEP)
  return (
    <motion.div className="safe-pad absolute inset-0 z-40 flex items-center justify-center px-3 py-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ background: 'radial-gradient(ellipse at center, rgba(255,214,230,0.35), rgba(58,42,79,0.6))' }}>
      <FallingHearts />
      <AnimatePresence mode="wait">
        {!open ? (
          <Envelope key="env" onOpened={() => setOpen(true)} />
        ) : (
          <motion.div
            key="letter"
            className="relative flex max-h-full w-full max-w-xl flex-col"
            initial={instant ? { opacity: 0 } : { scaleY: 0.15, scaleX: 0.75, y: 80, opacity: 0 }}
            animate={{ scaleY: 1, scaleX: 1, y: 0, opacity: 1 }}
            transition={{ duration: instant ? 0.4 : 0.9, ease: [0.2, 0.9, 0.3, 1.05] }}
            style={{ transformOrigin: 'bottom center' }}
          >
            <div
              ref={paper}
              onClick={revealAll}
              className="letter-paper scroll-soft relative min-h-0 overflow-y-auto rounded-[28px] border-4 border-white px-6 pb-7 pt-9 shadow-[0_10px_0_rgba(143,116,214,0.3),0_30px_60px_rgba(58,42,79,0.4)] sm:px-11"
            >
              <motion.div
                className="absolute left-1/2 top-0 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-2xl shadow-[0_4px_0_#c9567f]"
                style={{ background: 'radial-gradient(circle at 35% 30%, #ff9cc2, #f07aa8)' }}
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 1.6 }}
              >
                💌
              </motion.div>
              {['💗', '✨', '💖'].map((e, i) => (
                <motion.span key={i} className="pointer-events-none absolute text-lg" style={{ right: `${8 + i * 7}%`, top: `${3 + (i % 2) * 2}%` }} animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 2.2 + i * 0.4, delay: i * 0.5 }}>{e}</motion.span>
              ))}
              <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: instant ? 0 : 0.3, duration: 0.7 }} className="text-[34px] font-bold leading-none text-[#e5739d]" style={{ fontFamily: 'Caveat, cursive' }}>
                {FINALE.letterGreeting}
              </motion.p>
              <div className="mt-3 space-y-3">
                {FINALE.letterParagraphs.map((p, i) => (
                  <motion.p
                    key={i}
                    ref={(el) => (paras.current[i] = el)}
                    initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ delay: d(i), duration: instant ? 0.3 : 1.0 }}
                    className={i === 0 ? 'text-[28px] font-bold leading-tight text-[#e5739d] sm:text-[30px]' : 'text-[22px] leading-[1.38] text-[#4a3b5c] sm:text-[24px]'}
                    style={{ fontFamily: 'Caveat, cursive' }}
                  >
                    {p}
                  </motion.p>
                ))}
              </div>
              <motion.div ref={closing} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: d(n), duration: 1 }} className="mt-5 text-right" style={{ fontFamily: 'Caveat, cursive' }}>
                <div className="text-[24px] text-[#4a3b5c]">{FINALE.letterClosing}</div>
                <div className="text-[32px] font-bold leading-tight text-[#8f74d6]">
                  {FINALE.letterSignature}{' '}
                  <motion.span className="inline-block" animate={{ scale: [1, 1.25, 1] }} transition={{ repeat: Infinity, duration: 1.2 }}>❤️</motion.span>
                </div>
              </motion.div>
              {!instant && !showEnd && <div className="mt-3 text-center text-xs font-medium text-[#b5a6d6]">Tap the letter to read it all at once</div>}
            </div>
            <AnimatePresence>
              {showEnd && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex shrink-0 flex-col items-center gap-3 text-center">
                  <div className="title-text text-xl font-bold sm:text-2xl">{FINALE.theEnd}</div>
                  <div className="flex flex-wrap justify-center gap-3">
                    <motion.button onClick={enterGarden} className="game-btn px-6 py-3 text-lg" animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 1.6 }}>🌷 {FINALE.gardenButton}</motion.button>
                    <button onClick={restart} className="game-btn game-btn-lav px-6 py-3 text-lg">{FINALE.playAgain}</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function Finale() {
  const scene = useGame((s) => s.scene)
  const stage = useGame((s) => s.giftStage)
  const phase = useGame((s) => s.phase)
  const fading = useGame((s) => s.fading)
  const paused = useGame((s) => s.paused)
  const openGift = useGame((s) => s.openGift)
  const isTouch = useGame((s) => s.isTouch)
  const show = scene === 'secret' && !fading && phase === 'playing' && stage === 'closed' && !paused
  return (
    <>
      <AnimatePresence>
        {show && (
          <motion.div key="found" className="pointer-events-none absolute inset-x-0 top-[13%] z-20 flex flex-col items-center px-4 text-center max-sm:top-[calc(var(--sat)+120px)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -30 }}>
            <motion.h2 initial={{ scale: 0.3 }} animate={{ scale: [0.3, 1.15, 1] }} transition={{ duration: 0.9, delay: 0.4 }} className="title-text text-4xl font-bold sm:text-6xl">
              {FINALE.foundTitle}
            </motion.h2>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="mt-2 rounded-full bg-white/85 px-4 py-1 text-sm font-semibold text-[#8f74d6]">
              A little something, just for {FRIEND_NAME}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {show && (
          <motion.div key="btn" className={`absolute inset-x-0 bottom-28 z-20 flex justify-center sm:bottom-16 ${isTouch ? 'touch-text-bottom' : ''}`} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 1.3 }} transition={{ delay: 1.6, type: 'spring' }}>
            <motion.button onClick={openGift} className="game-btn flex items-center gap-2 px-8 py-4 text-xl" animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 1.3 }}>
              <Gift size={24} /> {FINALE.openButton}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>{scene === 'secret' && stage === 'letter' && <Letter key="letter" />}</AnimatePresence>
    </>
  )
}
