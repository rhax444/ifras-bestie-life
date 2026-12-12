import { motion, AnimatePresence } from 'framer-motion'
import { X, ShoppingBag, Shirt } from 'lucide-react'
import { useGame } from '../../store/useGame'
import { SHOPPING_DAY as H, SHOPS, FRIEND_NAME } from '../../config/gameConfig'

const Sheet = ({ children, onClose, wide = false }) => (
  <motion.div
    className="safe-pad absolute inset-0 z-30 flex items-end justify-center px-3 pb-4 sm:items-center sm:justify-end sm:pr-8"
    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    onClick={onClose}
  >
    <motion.div
      className={`game-panel relative w-full ${wide ? 'max-w-md' : 'max-w-sm'} max-h-[62dvh] overflow-y-auto scroll-soft p-5 sm:max-h-full`}
      initial={{ scale: 0.85, y: 30, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.9, y: 20, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 240, damping: 20 }}
      onClick={(e) => e.stopPropagation()}
    >
      {onClose && (
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-[#fdf1f6] text-[#e5739d] hover:bg-[#ffe3ef]"><X size={18} /></button>
      )}
      {children}
    </motion.div>
  </motion.div>
)

// ---------- browsing a shop ----------
function BrowsePanel() {
  const open = useGame((s) => s.panel === 'browse')
  const shopId = useGame((s) => s.browseShop)
  const shopDay = useGame((s) => s.shopDay)
  const purchases = useGame((s) => s.purchases)
  const { buyItem, closePanel, openPanel } = useGame.getState()
  const shop = SHOPS[shopId]
  const stock = H.shops[shopId]
  const shopping = shopDay === 'shopping'
  const bags = purchases.length + 1
  const full = bags >= H.maxBags
  const wardrobeTab = { clothing: 'outfit', accessories: 'hat', gifts: 'bag' }[shopId]
  return (
    <AnimatePresence>
      {open && shop && stock && (
        <Sheet key="browse" onClose={closePanel} wide>
          <div className="flex items-center gap-2" style={{ color: stock.color }}>
            <ShoppingBag size={22} />
            <h2 className="pr-8 text-xl font-bold">{shop.name}</h2>
          </div>
          <p className="mt-0.5 text-sm text-[#8a7b9a]">
            {shopping ? `Pick something cute. Hamza is carrying ${bags} bag${bags === 1 ? '' : 's'}.` : 'Just browsing for now. Hamza (by the Shopping Street sign) is your bag carrier.'}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {stock.items.map((it, i) => {
              const owned = purchases.some((p) => p.item === it.id)
              const disabled = !shopping || owned || full
              return (
                <motion.button
                  key={it.id}
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  whileHover={disabled ? undefined : { y: -2 }} whileTap={disabled ? undefined : { scale: 0.97 }}
                  onClick={() => !disabled && buyItem(shopId, it.id)}
                  aria-disabled={disabled}
                  className={`relative flex flex-col items-center rounded-2xl border-2 bg-white p-3 text-center transition ${owned ? 'border-[#b5ead7]' : 'border-[#f6e8f3] hover:border-[#ffb3cf]'} ${disabled && !owned ? 'opacity-60' : ''}`}
                >
                  <span className="grid h-12 w-12 place-items-center rounded-2xl text-3xl" style={{ background: stock.color + '33' }}>{it.emoji}</span>
                  <span className="mt-1.5 text-sm font-bold leading-tight text-[#4a3b5c]">{it.name}</span>
                  <span className="mt-0.5 text-[11px] leading-tight text-[#8a7b9a]">{it.tag}</span>
                  <span className="mt-1.5 rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: owned ? '#e6f7ef' : '#fdf1f6', color: owned ? '#3f9a74' : '#e5739d' }}>
                    {owned ? 'In the bag ✓' : it.price}
                  </span>
                </motion.button>
              )
            })}
          </div>
          {full && shopping && <p className="mt-3 text-center text-xs font-semibold text-[#e5739d]">Hamza's arms are completely full. Time for ice cream? 🍦</p>}
          <div className="mt-4 flex gap-2">
            {wardrobeTab && (
              <button onClick={() => openPanel('shop', wardrobeTab)} className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#f4effc] py-2.5 text-sm font-bold text-[#8f74d6] hover:bg-[#ebe3fa]">
                <Shirt size={16} /> Try on styles
              </button>
            )}
            <button onClick={closePanel} className="game-btn flex-1 py-2.5">Done browsing</button>
          </div>
        </Sheet>
      )}
    </AnimatePresence>
  )
}

// ---------- talking to Hamza mid-shopping ----------
function HamzaMenu() {
  const open = useGame((s) => s.panel === 'hamza')
  const isTouch = useGame((s) => s.isTouch)
  const purchases = useGame((s) => s.purchases)
  const { keepShopping, iceCreamBreak, closePanel } = useGame.getState()
  const n = purchases.length + 1
  const line = useGame((s) => s.hamzaQuote)
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="hamza-menu"
          className={`absolute inset-x-0 bottom-6 z-30 flex justify-center px-3 ${isTouch ? 'touch-text-bottom' : ''}`}
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
        >
          <div className="game-panel w-full max-w-sm px-5 pb-4 pt-4 text-center">
            <div className="text-lg font-bold text-[#4a3b5c]">🛍️ {H.menuTitle} <span className="text-sm font-semibold text-[#a493c7]">· {n} bag{n === 1 ? '' : 's'}</span></div>
            <div className="text-xs font-medium text-[#8f74d6]">{H.menuSub}</div>
            {line && <p className="mt-2 text-sm italic text-[#6d5d80]">"{line}"</p>}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button onClick={keepShopping} disabled={n >= H.maxBags} className="rounded-2xl border-2 border-white bg-[#f4effc] px-2 py-3 text-sm font-bold text-[#8f74d6] shadow-[0_3px_0_rgba(143,116,214,0.25)] transition hover:-translate-y-0.5 disabled:opacity-50">
                🛍️ {H.keepShopping}
              </button>
              <button onClick={iceCreamBreak} className="rounded-2xl border-2 border-white bg-[#fff0f6] px-2 py-3 text-sm font-bold text-[#c9567f] shadow-[0_3px_0_rgba(201,86,127,0.25)] transition hover:-translate-y-0.5">
                {H.iceCreamBreak}
              </button>
            </div>
            <button onClick={closePanel} className="mt-3 text-sm font-semibold text-[#a493c7] hover:text-[#8f74d6]">Close</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ---------- picking an ice cream flavour ----------
function FlavourPicker() {
  const open = useGame((s) => s.panel === 'flavour')
  const { pickFlavour, closePanel } = useGame.getState()
  return (
    <AnimatePresence>
      {open && (
        <Sheet key="flavour" onClose={closePanel}>
          <h2 className="pr-8 text-xl font-bold text-[#e5739d]">🍦 {H.flavourTitle}</h2>
          <p className="mt-0.5 text-sm text-[#8a7b9a]">{H.flavourSub}</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {H.flavours.map((f, i) => (
              <motion.button
                key={f.id}
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                whileHover={{ y: -3 }} whileTap={{ scale: 0.95 }}
                onClick={() => pickFlavour(f.id)}
                className="flex flex-col items-center rounded-2xl border-2 border-[#f6e8f3] bg-white px-1 pb-2 pt-2.5 hover:border-[#ffb3cf]"
              >
                <span className="relative block h-14 w-10">
                  <span className="absolute left-1/2 top-0 h-9 w-9 -translate-x-1/2 rounded-full border-2 border-white shadow-sm" style={{ background: f.color }} />
                  <span className="absolute bottom-0 left-1/2 h-0 w-0 -translate-x-1/2 border-x-[13px] border-t-[26px] border-x-transparent border-t-[#e2b07a]" />
                </span>
                <span className="mt-1 text-xs font-bold leading-tight text-[#4a3b5c]">{f.name}</span>
              </motion.button>
            ))}
          </div>
        </Sheet>
      )}
    </AnimatePresence>
  )
}

// ---------- the surprise bag ----------
function GiftReveal() {
  const shopDay = useGame((s) => s.shopDay)
  const opened = useGame((s) => s.giftOpened)
  const dialog = useGame((s) => !!s.dialog)
  const { openShopGift, finishShopDay } = useGame.getState()
  const ready = useGame((s) => s.giftReady)
  const show = shopDay === 'gift' && ready && !dialog
  const sparkles = Array.from({ length: 10 })
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="shop-gift"
          className="safe-pad absolute inset-0 z-30 flex items-center justify-center bg-[#4a3b5c]/25 px-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <motion.div
            className="game-panel relative w-full max-w-sm overflow-hidden px-6 pb-6 pt-5 text-center"
            initial={{ scale: 0.8, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          >
            <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#a493c7]">{H.gift.from}</div>
            <AnimatePresence mode="wait">
              {!opened ? (
                <motion.button
                  key="closed"
                  onClick={openShopGift}
                  className="mx-auto mt-3 block"
                  aria-label={H.gift.tap}
                  exit={{ scale: 1.15, opacity: 0, transition: { duration: 0.35 } }}
                >
                  <motion.div
                    animate={{ rotate: [0, -4, 4, -3, 3, 0], y: [0, -4, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.6 }}
                    className="relative mx-auto h-40 w-32"
                  >
                    {/* handles */}
                    <div className="absolute left-1/2 top-0 h-12 w-16 -translate-x-1/2 rounded-t-full border-[6px] border-b-0 border-[#e5a92e]" />
                    {/* tissue paper */}
                    <div className="absolute left-4 top-6 h-10 w-10 rotate-[-18deg] rounded-md bg-[#ffd6e6]" />
                    <div className="absolute right-4 top-6 h-10 w-10 rotate-[20deg] rounded-md bg-[#e6dcff]" />
                    {/* bag */}
                    <div className="absolute inset-x-0 bottom-0 h-28 rounded-xl bg-gradient-to-b from-[#ffe08a] to-[#ffc94d] shadow-[0_8px_0_#e5a92e]">
                      <div className="absolute inset-x-0 top-0 h-4 rounded-t-xl bg-[#fffaf3]/70" />
                      <div className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/3 place-items-center rounded-full bg-[#fffaf3] text-2xl shadow-inner">❤️</div>
                    </div>
                  </motion.div>
                  <div className="mt-3 text-sm font-bold text-[#8f74d6]">{H.gift.tap}</div>
                </motion.button>
              ) : (
                <motion.div key="open" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative mt-2">
                  {sparkles.map((_, i) => (
                    <motion.span
                      key={i}
                      className="pointer-events-none absolute left-1/2 top-12 text-lg"
                      initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
                      animate={{ x: Math.cos((i / 10) * Math.PI * 2) * 120, y: Math.sin((i / 10) * Math.PI * 2) * 80 - 10, opacity: 0, scale: 1.2 }}
                      transition={{ duration: 1.3, ease: 'easeOut' }}
                    >
                      {i % 2 ? '✨' : '💖'}
                    </motion.span>
                  ))}
                  <motion.div
                    initial={{ y: 40, scale: 0.3, rotate: -20 }} animate={{ y: 0, scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 12 }}
                    className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-gradient-to-b from-[#fff6d6] to-[#ffe08a] text-5xl shadow-[0_0_40px_rgba(255,210,122,0.8)]"
                  >
                    {H.gift.itemEmoji}
                  </motion.div>
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-3 text-sm font-bold text-[#8f74d6]">
                    {H.gift.item}
                  </motion.div>
                  <motion.p
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.8 }}
                    style={{ fontFamily: "var(--font-hand)" }} className="mt-3 text-2xl leading-snug text-[#4a3b5c]"
                  >
                    {H.gift.message}
                  </motion.p>
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }} className="mt-1 text-sm text-[#a493c7]">
                    for {FRIEND_NAME}, from {H.short}
                  </motion.div>
                  <motion.button
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.3 }}
                    onClick={finishShopDay}
                    className="game-btn mt-5 w-full py-3"
                  >
                    {H.gift.thanks}
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function ShoppingDay() {
  return (
    <>
      <BrowsePanel />
      <HamzaMenu />
      <FlavourPicker />
      <GiftReveal />
    </>
  )
}
