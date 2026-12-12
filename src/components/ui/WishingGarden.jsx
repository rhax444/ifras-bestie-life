import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, Pencil, Mail, Loader2, X } from 'lucide-react'
import { useGame } from '../../store/useGame'
import { WISHING_GARDEN as WG } from '../../config/gameConfig'

function Twinkles({ n = 14 }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {Array.from({ length: n }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute text-sm"
          style={{ left: `${(i * 37) % 100}%`, top: `${(i * 61) % 100}%` }}
          animate={{ opacity: [0.15, 0.9, 0.15], scale: [0.8, 1.2, 0.8] }}
          transition={{ duration: 2.4 + (i % 4) * 0.6, repeat: Infinity, delay: i * 0.3 }}
        >
          {['✨', '⭐', '·', '💫'][i % 4]}
        </motion.span>
      ))}
    </div>
  )
}

function GardenIntro() {
  const close = useGame((s) => s.closeGardenIntro)
  return (
    <motion.div className="safe-pad absolute inset-0 z-40 flex items-center justify-center px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ background: 'radial-gradient(ellipse at center, rgba(255,214,240,0.25), rgba(58,42,99,0.55))' }}>
      <motion.div
        className="game-panel relative w-full max-w-md overflow-hidden px-6 py-7 text-center sm:px-8"
        initial={{ y: 40, scale: 0.9, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        transition={{ type: 'spring', delay: 0.3 }}
        style={{ background: 'linear-gradient(180deg, #fffaf3, #f6edff)' }}
      >
        <Twinkles />
        <motion.div className="text-5xl" animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2.6 }}>🌷</motion.div>
        <h2 className="title-text mt-2 text-3xl font-bold sm:text-4xl">{WG.title}</h2>
        <p className="mt-4 text-[26px] leading-snug text-[#4a3b5c]" style={{ fontFamily: 'Caveat, cursive' }}>{WG.intro}</p>
        <p className="mt-3 text-sm font-medium text-[#8f74d6]">{WG.hint}</p>
        <button onClick={close} className="game-btn relative mt-5 px-8 py-3 text-lg">{WG.enterButton}</button>
      </motion.div>
    </motion.div>
  )
}

function WishWriter({ index }) {
  const w = WG.wishes[index]
  const value = useGame((s) => s.wishes[index])
  const setWish = useGame((s) => s.setWish)
  const ref = useRef()
  const isTouch = useGame((s) => s.isTouch)
  useEffect(() => { if (!isTouch) ref.current?.focus() }, [index, isTouch])
  return (
    <motion.div key={index} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }}>
      <div className="flex items-center gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-2xl shadow-[0_4px_0_rgba(0,0,0,0.08)]" style={{ background: w.color }}>{w.emoji}</div>
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#8f74d6]">Wish {index + 1} of 3</div>
          <div className="text-lg font-bold leading-tight text-[#4a3b5c] sm:text-xl">{w.title}</div>
        </div>
      </div>
      <label htmlFor={`wish-${index}`} className="mt-4 block text-[24px] leading-snug text-[#e5739d]" style={{ fontFamily: 'Caveat, cursive' }}>{w.prompt}</label>
      <textarea
        id={`wish-${index}`}
        ref={ref}
        value={value}
        maxLength={WG.maxLength}
        onChange={(e) => setWish(index, e.target.value)}
        rows={5}
        placeholder="Write freely… this is just for you and the stars."
        className="wish-input scroll-soft mt-2 w-full resize-none rounded-2xl border-2 px-4 py-3 text-[17px] leading-relaxed text-[#4a3b5c] outline-none transition focus:shadow-[0_0_0_4px_rgba(200,182,242,0.45)]"
        style={{ borderColor: w.color, background: 'repeating-linear-gradient(180deg, #fffdf7 0 31px, rgba(200,182,242,0.28) 31px 32px)' }}
      />
      <div className="mt-1 text-right text-xs text-[#a493c7]">{value.length}/{WG.maxLength}</div>
    </motion.div>
  )
}

function Review() {
  const wishes = useGame((s) => s.wishes)
  const setStep = useGame((s) => s.setWishStep)
  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }}>
      <div className="text-center">
        <div className="text-3xl">💫</div>
        <h3 className="text-xl font-bold text-[#4a3b5c] sm:text-2xl">{WG.reviewTitle}</h3>
      </div>
      <div className="mt-3 space-y-3">
        {WG.wishes.map((w, i) => (
          <div key={i} className="relative rounded-2xl border-l-4 bg-white/80 px-4 py-3" style={{ borderColor: w.color }}>
            <div className="flex items-start justify-between gap-2">
              <div className="text-sm font-bold text-[#8f74d6]">{w.emoji} {w.title}</div>
              <button onClick={() => setStep(i)} className="flex shrink-0 items-center gap-1 rounded-full bg-[#f3ecff] px-2.5 py-1 text-xs font-semibold text-[#8f74d6] hover:bg-[#e7dcff]" aria-label={`Edit wish ${i + 1}`}>
                <Pencil size={12} /> Edit
              </button>
            </div>
            <p className={`mt-1 whitespace-pre-wrap break-words text-[22px] leading-snug ${wishes[i].trim() ? 'text-[#4a3b5c]' : 'italic text-[#c3b6dd]'}`} style={{ fontFamily: 'Caveat, cursive' }}>
              {wishes[i].trim() || 'Not written yet'}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

function WishPanel() {
  const step = useGame((s) => s.wishStep)
  const progress = useGame((s) => s.wishProgress)
  const wishes = useGame((s) => s.wishes)
  const status = useGame((s) => s.wishStatus)
  const error = useGame((s) => s.wishError)
  const { setWishStep, wishLater, submitWishes } = useGame.getState()
  const allWritten = wishes.every((w) => w.trim())
  const sending = status === 'sending'
  const sent = status === 'sent'
  const current = step < 3 ? wishes[step].trim() : ''

  return (
    <motion.div className="safe-pad absolute inset-0 z-40 flex items-center justify-center px-3 py-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ background: 'rgba(58,42,99,0.45)' }}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={WG.title}
        className="game-panel relative flex max-h-full w-full max-w-lg flex-col overflow-hidden"
        initial={{ y: 40, scale: 0.94 }}
        animate={{ y: 0, scale: 1 }}
        style={{ background: 'linear-gradient(180deg, #fffaf3, #f8f0ff)' }}
      >
        <button onClick={wishLater} className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/80 text-[#8f74d6] hover:bg-white" aria-label="Close" disabled={sending}><X size={18} /></button>

        {sent ? (
          <div className="px-6 py-10 text-center">
            <div className="text-5xl">🌟</div>
            <p className="mt-3 text-[26px] leading-snug text-[#4a3b5c]" style={{ fontFamily: 'Caveat, cursive' }}>{WG.alreadySent}</p>
            <button onClick={wishLater} className="game-btn mt-5 px-8 py-3">Okay ❤️</button>
          </div>
        ) : (
          <>
            {/* progress dots */}
            <div className="flex shrink-0 items-center justify-center gap-2 pt-5">
              {[0, 1, 2, 3].map((i) => (
                <button
                  key={i}
                  onClick={() => !sending && i <= progress && setWishStep(i)}
                  disabled={i > progress}
                  aria-label={i < 3 ? `Wish ${i + 1}` : 'Review'}
                  className="h-2.5 rounded-full transition-all disabled:cursor-default"
                  style={{ width: step === i ? 28 : 10, background: i < 3 ? (wishes[i].trim() ? WG.wishes[i].color : '#e7dcff') : (step === 3 ? '#8f74d6' : '#e7dcff') }}
                />
              ))}
            </div>

            <div className="scroll-soft min-h-0 flex-1 overflow-y-auto px-5 pb-2 pt-4 sm:px-7">
              <AnimatePresence mode="wait">
                {step < 3 ? <WishWriter key={step} index={step} /> : <Review key="review" />}
              </AnimatePresence>

              {step === 3 && (
                <div className="mt-4 rounded-2xl border-2 border-dashed border-[#e7a6c4] bg-[#fff0f6] px-4 py-3 text-center text-sm font-semibold leading-snug text-[#c9567f]">
                  {WG.consent}
                </div>
              )}
              {step === 3 && !allWritten && (
                <div className="mt-3 text-center text-sm font-medium text-[#a493c7]">Write all three wishes to send them. Tap “Edit” on any that's still empty.</div>
              )}
              <AnimatePresence>
                {error && step === 3 && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="mt-3 rounded-2xl bg-[#fff4e0] px-4 py-3 text-center text-sm font-medium text-[#a8661b]">
                    {error === 'notConfigured' ? WG.notConfigured : WG.failed}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-center gap-3 px-5 pb-5 pt-3">
              {step < 3 ? (
                <>
                  <button onClick={() => setWishStep(Math.max(0, step - 1))} disabled={step === 0} className="game-btn game-btn-lav flex items-center gap-1 px-5 py-2.5 disabled:opacity-40"><ArrowLeft size={18} /> Back</button>
                  <button onClick={() => setWishStep(step + 1)} disabled={!current} className="game-btn flex items-center gap-1 px-6 py-2.5 disabled:opacity-50">
                    {step === 2 ? 'Review my wishes' : 'Next wish'} <ArrowRight size={18} />
                  </button>
                </>
              ) : (
                <>
                  <button onClick={wishLater} disabled={sending} className="game-btn game-btn-lav px-6 py-3 disabled:opacity-50">{WG.laterButton}</button>
                  <button onClick={submitWishes} disabled={!allWritten || sending} className="game-btn flex items-center gap-2 px-6 py-3 text-lg disabled:opacity-50">
                    {sending ? <><Loader2 size={18} className="animate-spin" /> {WG.sending}</> : WG.submitButton}
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  )
}

// Three glowing stars travelling up into the sky after the wishes are sent
function Celebration() {
  const close = useGame((s) => s.closeCelebration)
  const colors = WG.wishes.map((w) => w.color)
  return (
    <motion.div className="safe-pad absolute inset-0 z-40 flex items-center justify-center overflow-hidden px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ background: 'linear-gradient(180deg, rgba(43,33,99,0.75), rgba(169,142,230,0.35) 70%, rgba(255,196,220,0.2))' }}>
      {colors.map((c, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: `${30 + i * 20}%`, bottom: '-10%' }}
          initial={{ y: 0, x: 0, scale: 0.6, opacity: 0 }}
          animate={{ y: '-115vh', x: [0, (i - 1) * 50, (i - 1) * 25], scale: [0.6, 1.2, 0.7], opacity: [0, 1, 1, 0.9, 0] }}
          transition={{ duration: 4.2, delay: 0.3 + i * 0.45, ease: [0.4, 0, 0.6, 1] }}
        >
          <div className="relative grid place-items-center">
            <div className="absolute h-24 w-24 rounded-full blur-2xl" style={{ background: c, opacity: 0.8 }} />
            <div className="absolute top-10 h-40 w-2 rounded-full blur-sm" style={{ background: `linear-gradient(${c}, transparent)` }} />
            <span className="relative text-6xl drop-shadow-[0_0_12px_rgba(255,240,180,0.9)]">⭐</span>
          </div>
        </motion.div>
      ))}
      <Twinkles n={24} />
      <motion.div className="relative max-w-lg text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 3.2, duration: 1 }}>
        <p className="text-[30px] leading-snug text-white drop-shadow-[0_2px_8px_rgba(58,42,99,0.8)] sm:text-[36px]" style={{ fontFamily: 'Caveat, cursive' }}>{WG.success}</p>
        <button onClick={close} className="game-btn mt-6 px-8 py-3 text-lg">Continue ✨</button>
      </motion.div>
    </motion.div>
  )
}

export default function WishingGarden() {
  const scene = useGame((s) => s.scene)
  const intro = useGame((s) => s.gardenIntro)
  const panel = useGame((s) => s.panel)
  const celebrate = useGame((s) => s.celebrate)
  const fading = useGame((s) => s.fading)
  const paused = useGame((s) => s.paused)
  const status = useGame((s) => s.wishStatus)
  const isTouch = useGame((s) => s.isTouch)
  const { backToLetter, openWishes } = useGame.getState()
  const inGarden = scene === 'garden'
  const calm = inGarden && !intro && !panel && !celebrate && !fading && !paused
  return (
    <>
      <AnimatePresence>
        {calm && (
          <motion.div key="garden-actions" className={`pointer-events-none absolute inset-x-0 bottom-5 z-20 flex flex-wrap justify-center gap-3 px-4 ${isTouch ? 'touch-above-text' : ''}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {status !== 'sent' && (
              <button onClick={() => openWishes(3)} className="game-btn pointer-events-auto flex items-center gap-2 px-5 py-2.5">🌟 Make my wishes</button>
            )}
            <button onClick={backToLetter} className="game-btn game-btn-lav pointer-events-auto flex items-center gap-2 px-5 py-2.5"><Mail size={18} /> {WG.backToLetter}</button>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>{inGarden && intro && !fading && <GardenIntro key="gi" />}</AnimatePresence>
      <AnimatePresence>{inGarden && panel === 'wishes' && <WishPanel key="wp" />}</AnimatePresence>
      <AnimatePresence>{inGarden && celebrate && <Celebration key="cel" />}</AnimatePresence>
    </>
  )
}

