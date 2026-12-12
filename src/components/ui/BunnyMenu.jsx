import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '../../store/useGame'
import { BUNNY } from '../../config/gameConfig'

export default function BunnyMenu() {
  const open = useGame((s) => s.panel === 'bunny')
  const isTouch = useGame((s) => s.isTouch)
  const { petBunny, feedBunny, sitBunny, closePanel } = useGame.getState()
  const options = [
    { ...BUNNY.pet, run: petBunny },
    { ...BUNNY.feed, run: feedBunny },
    { ...BUNNY.sit, run: sitBunny },
  ]
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="bunny-menu"
          className={`absolute inset-x-0 bottom-6 z-30 flex justify-center px-3 ${isTouch ? 'touch-text-bottom' : ''}`}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
        >
          <div className="game-panel w-full max-w-sm px-5 pb-4 pt-4 text-center">
            <div className="text-lg font-bold text-[#4a3b5c]">🐰 {BUNNY.menuTitle}</div>
            <div className="text-xs font-medium text-[#8f74d6]">{BUNNY.menuSub}</div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {options.map((o) => (
                <button key={o.label} onClick={o.run} className="flex flex-col items-center gap-1 rounded-2xl border-2 border-white bg-[#fff0f6] px-2 py-2.5 text-xs font-semibold leading-tight text-[#c9567f] shadow-[0_3px_0_rgba(201,86,127,0.25)] transition hover:-translate-y-0.5 active:translate-y-0.5">
                  <span className="text-2xl">{o.emoji}</span>
                  {o.label}
                </button>
              ))}
            </div>
            <button onClick={closePanel} className="mt-3 text-sm font-semibold text-[#a493c7] hover:text-[#8f74d6]">{BUNNY.close}</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
