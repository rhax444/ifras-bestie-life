import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Bike, Navigation, Download, Camera } from 'lucide-react'
import { useGame } from '../../store/useGame'
import { BIKE_RIDE, FRIEND_NAME, SHOPPING_DAY } from '../../config/gameConfig'
import { RIDE_STOPS } from '../../game/layout'
import { player, cam } from '../../game/playerState'

// Next stop + a little arrow pointing the way (relative to the camera), and a way to leave the ride
function RideHUD() {
  const rideStage = useGame((s) => s.ride)
  const next = useGame((s) => s.rideNext)
  const blocked = useGame((s) => s.paused || !!s.panel || !!s.dialog || s.phase !== 'playing')
  const [nav, setNav] = useState({ dist: 0, angle: 0 })
  const stop = RIDE_STOPS[next]
  useEffect(() => {
    if (rideStage !== 'riding' || !stop) return
    const id = setInterval(() => {
      const dx = stop.x - player.x, dz = stop.z - player.z
      // camera looks along (-sin yaw, -cos yaw): angle of the stop relative to "up the screen"
      const a = Math.atan2(dx, dz) - Math.atan2(-Math.sin(cam.yaw), -Math.cos(cam.yaw))
      setNav({ dist: Math.hypot(dx, dz), angle: -a })
    }, 120)
    return () => clearInterval(id)
  }, [rideStage, stop])
  const show = rideStage === 'riding' && stop && !blocked
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="ridehud"
          initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}
          className="safe-pad pointer-events-none absolute inset-x-0 bottom-[11rem] z-20 flex justify-center px-3 sm:bottom-[6.5rem]"
        >
          <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/95 py-1.5 pl-1.5 pr-2 shadow-[0_4px_0_rgba(240,122,168,0.3),0_10px_24px_rgba(74,59,92,0.18)]">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#ffe3ef] text-[#e5739d]">
              <Navigation size={18} style={{ transform: `rotate(${(nav.angle * 180) / Math.PI - 45}deg)` }} />
            </div>
            <div className="leading-tight">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#b4a3cf]">Next stop · {next + 1}/{RIDE_STOPS.length}</div>
              <div className="text-sm font-bold text-[#4a3b5c]">{stop.emoji} {stop.name} <span className="font-semibold text-[#e5739d]">{Math.max(0, Math.round(nav.dist))} m</span></div>
            </div>
            <button
              onClick={() => useGame.getState().endRide()}
              className="ml-1 grid h-8 w-8 place-items-center rounded-full bg-[#f4effc] text-[#8f74d6] hover:bg-[#ebe3fb]"
              aria-label="End the bike ride" title="End the bike ride"
            >
              <X size={16} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Choosing a pose at a photo stop
function PosePanel() {
  const open = useGame((s) => s.panel === 'pose')
  const pose = useGame((s) => s.pose)
  const photo = useGame((s) => s.photo)
  const quote = useGame((s) => s.hamzaQuote)
  const { strikePose, keepRiding } = useGame.getState()
  return (
    <AnimatePresence>
      {open && !photo && (
        <motion.div
          key="pose"
          className="safe-pad pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-4"
          initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        >
          <div className="game-panel pointer-events-auto w-full max-w-md p-4">
            <div className="flex items-center gap-2 text-[#e5739d]">
              <Camera size={20} />
              <h2 className="text-lg font-bold">{quote ? `${SHOPPING_DAY.name}: “${quote}”` : 'Photo stop! 📸'}</h2>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {BIKE_RIDE.poses.map((p) => (
                <motion.button
                  key={p.id}
                  whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }}
                  disabled={!!pose}
                  onClick={() => strikePose(p.id)}
                  className={`flex flex-col items-center rounded-2xl border-2 px-1 py-2 text-xs font-bold transition ${pose === p.id ? 'border-[#f07aa8] bg-[#ffe3ef] text-[#e5739d]' : 'border-[#f1e6f7] bg-white text-[#4a3b5c] hover:border-[#f7b6cf]'} ${pose && pose !== p.id ? 'opacity-50' : ''}`}
                >
                  <span className="text-2xl">{p.emoji}</span>
                  {p.label}
                </motion.button>
              ))}
            </div>
            <p className="mt-2 text-center text-xs text-[#8a7b9a]">{pose ? 'Say cheese! 📸' : 'Pick a pose and Hamza does it with you.'}</p>
            <button onClick={keepRiding} disabled={!!pose} className="game-btn-lav game-btn mt-3 flex w-full items-center justify-center gap-2 py-2.5 disabled:opacity-60">
              <Bike size={18} /> Keep riding
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// The snapshot, as a polaroid
function Polaroid() {
  const photo = useGame((s) => s.photo)
  const { closePhoto, keepRiding } = useGame.getState()
  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          key="photo"
          className="safe-pad absolute inset-0 z-40 flex items-center justify-center bg-[#4a3b5c]/30 px-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 1.15, rotate: 6, opacity: 0 }} animate={{ scale: 1, rotate: -2, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 16 }}
            className="w-full max-w-xs rounded-md bg-white p-3 pb-4 shadow-[0_20px_50px_rgba(74,59,92,0.35)]"
          >
            <motion.img
              src={photo.url} alt={`${FRIEND_NAME} and Hamza at ${photo.stop}`}
              initial={{ filter: 'brightness(2.2) saturate(0)' }} animate={{ filter: 'brightness(1) saturate(1)' }} transition={{ duration: 1.4 }}
              className="aspect-[4/3] w-full rounded-sm object-cover"
            />
            <div style={{ fontFamily: 'var(--font-hand)' }} className="mt-2 text-center text-2xl leading-tight text-[#4a3b5c]">
              {FRIEND_NAME} & Hamza
            </div>
            <div className="text-center text-xs text-[#a493c7]">{photo.stop} · on our bike ride</div>
            <div className="mt-3 flex gap-2">
              <a href={photo.url} download={`ifra-and-hamza-${photo.stop.toLowerCase().replace(/[^a-z]+/g, '-')}.jpg`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f4effc] text-[#8f74d6] hover:bg-[#ebe3fb]" aria-label="Save photo" title="Save photo">
                <Download size={18} />
              </a>
              <button onClick={closePhoto} className="flex-1 rounded-full bg-[#ffe3ef] py-2.5 text-sm font-bold text-[#e5739d] hover:bg-[#ffd6e6]">Another pose</button>
              <button onClick={keepRiding} className="game-btn flex-1 py-2.5 text-sm">Keep riding</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// The last words of the ride, over the sunset
function EndingCard() {
  const open = useGame((s) => s.endingCard)
  const { endRide } = useGame.getState()
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="endcard"
          className="safe-pad absolute inset-0 z-40 flex items-center justify-center px-5"
          style={{ background: 'radial-gradient(ellipse at center, rgba(255,190,160,0.25), rgba(74,59,92,0.45))' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.6 }}
        >
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
              key={i}
              className="pointer-events-none absolute text-2xl"
              style={{ left: `${8 + ((i * 37) % 84)}%`, bottom: '-5%' }}
              animate={{ y: ['0vh', '-110vh'], opacity: [0, 0.9, 0], x: [0, i % 2 ? 20 : -20, 0] }}
              transition={{ duration: 7 + (i % 4), repeat: Infinity, delay: i * 0.6, ease: 'easeOut' }}
            >
              {i % 3 ? '❤️' : '💗'}
            </motion.div>
          ))}
          <motion.div
            initial={{ y: 30, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ delay: 0.6, duration: 1.4, ease: 'easeOut' }}
            className="relative max-w-md rounded-[28px] bg-white/90 px-7 py-8 text-center shadow-[0_20px_60px_rgba(74,59,92,0.35)] backdrop-blur"
          >
            <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.6, repeat: Infinity }} className="text-4xl">❤️</motion.div>
            <p style={{ fontFamily: 'var(--font-hand)' }} className="mt-3 text-[1.7rem] leading-snug text-[#4a3b5c]">{BIKE_RIDE.card}</p>
            <motion.button
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3 }}
              onClick={endRide}
              className="game-btn mt-6 px-8 py-3"
            >
              Keep this memory 💗
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function RideUI() {
  return (
    <>
      <RideHUD />
      <PosePanel />
      <Polaroid />
      <EndingCard />
    </>
  )
}
