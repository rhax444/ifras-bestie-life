import { create } from 'zustand'
import {
  FRIEND_NAME, BEDROOM_LINES, CAFE, HEARTS, KEYS, SHOPS, NPCS, EASTER_EGGS, SECRET_HOUSE,
  ACHIEVEMENTS, DEFAULT_LOOK, LOCATIONS, QUESTS, BUNNY, SHOPPING_DAY, BIKE_RIDE,
} from '../config/gameConfig'
import { ride, resetRide, startMount, dismount, remount, parkAt, stopAt } from '../game/rideState'
import { hamza, resetHamza, hamzaAction, placeHamza } from '../game/hamzaState'
import { resetBunny, bunnyAction, bunnySit, bunny } from '../game/bunnyState'
import { audio } from '../audio/sound'
import { resetPlayer, playAction, player, cam } from '../game/playerState'
import { SECRET_SPAWN, SPAWN, GARDEN_SPAWN, COLLIDERS_TOWN, COLLIDERS_SECRET, BENCH_SEATS, RIDE_STOPS, VIEWPOINT, HAMZA_SPOT } from '../game/layout'
import { raycastBoxes, resolveCollisions } from '../game/collision'
import { clearInput } from '../game/input'

let noteId = 0

// Hamza never says the same line (or the same idea in other words) twice in one shopping session
const usedLines = new Set(), usedIdeas = new Set()
export function resetHamzaLines() { usedLines.clear(); usedIdeas.clear() }
export function hamzaLine(pool) {
  const fresh = (SHOPPING_DAY.lines[pool] || []).filter(([idea, text]) => !usedIdeas.has(idea) && !usedLines.has(text))
  if (!fresh.length) return null
  const [idea, text] = fresh[Math.floor(Math.random() * fresh.length)]
  usedIdeas.add(idea); usedLines.add(text)
  return text
}

// Only a "sent" marker and its date are kept on this device: never the wishes themselves.
const SENT_KEY = 'ifras-life:wishes-sent'
const readSent = () => { try { return localStorage.getItem(SENT_KEY) } catch { return null } }
const newWishId = () => (globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`)
const SOCIAL_IDS = ['mayor', 'gardener', 'kid', 'barista', 'clothing', 'accessories', 'gifts']

const initial = () => ({
  phase: 'intro', // intro | entering | tutorial | playing | finale
  paused: false,
  scene: 'town', // town | secret
  fading: false,
  look: { ...DEFAULT_LOOK },
  location: 'bedroom',
  discovered: { bedroom: true },
  hearts: [false, false, false],
  keys: [false, false, false],
  unlocked: false,
  giftStage: 'closed', // closed | opening | letter
  eggs: {},
  talked: {},
  bedroomSeen: {},
  drinks: {},
  heldDrink: null,
  brewing: null, // { id, step }
  achievements: {},
  dialog: null, // { speaker, emoji, lines, index }
  panel: null, // 'cafe' | 'shop' | 'customize'
  shopTab: 'outfit',
  reveal: null, // { type: 'heart' | 'key', index }
  banner: null, // { title, subtitle, emoji }
  notifications: [],
  nearby: null,
  bunnyMet: false,
  // shopping day with Hamza
  shopDay: 'idle', // idle | shopping | icecream | eating | gift | done
  shopRounds: 0,
  purchases: [], // [{ shop, item }] this round
  browseShop: null,
  flavour: null,
  iceEaten: 0, // 0-1, how much of her scoop is gone
  giftOpened: false,
  giftReady: false,
  // the bicycle ride
  ride: 'none', // none | mounting | riding | photo | ending
  rideNext: 0, // index of the next stop
  pose: null, // the pose they're doing for a photo
  photo: null, // { url, stop } the last photo taken
  photoRequest: 0, // bumped to ask the canvas for a snapshot
  sunset: false,
  endingCard: false,
  rideDone: false,
  hamzaQuote: null, // the line Hamza says on the menu / photo panel (null: nothing new to say)
  // wishing garden
  gardenIntro: false,
  letterSeen: false,
  wishes: ['', '', ''],
  wishStep: 0, // 0-2: writing a wish, 3: review
  wishProgress: 0, // one shared sequence: wishes finished so far (0-3); every wish object opens the next one
  wishStatus: readSent() ? 'sent' : 'idle', // idle | sending | sent | error
  wishError: null, // 'failed' | 'notConfigured'
  wishId: newWishId(), // one id per set of wishes, so a retry can never send twice
  celebrate: false,
  showMap: !(typeof window !== 'undefined' && window.innerWidth < 640),
})

export const useGame = create((set, get) => ({
  ...initial(),
  musicOn: true,
  muted: false,
  quality: 'high',
  // Touch UI for phones/tablets (coarse pointer). Touchscreen laptops with a mouse keep the desktop UI.
  isTouch: typeof window !== 'undefined' && (
    window.matchMedia?.('(pointer: coarse)').matches ||
    (navigator.maxTouchPoints > 0 && !window.matchMedia?.('(any-pointer: fine)').matches)
  ),

  // ---------- flow ----------
  startGame: () => {
    audio.init()
    audio.play('start')
    audio.play('whoosh')
    audio.startMusic()
    set({ phase: 'entering' })
  },
  finishEntering: () => set({ phase: 'tutorial' }),
  finishTutorial: () => {
    audio.play('click')
    clearInput()
    set({ phase: 'playing' })
    get().unlockAchievement('firstSteps')
    setTimeout(() => get().showBanner(LOCATIONS.bedroom.name, 'Home sweet chaotic home', LOCATIONS.bedroom.emoji), 400)
  },
  togglePause: () => {
    const s = get()
    if (s.phase !== 'playing' && s.phase !== 'finale') return
    if (s.panel) return set({ panel: null })
    if (s.dialog) return s.shopDay === 'eating' || s.ride === 'ending' ? get().closeDialog() : set({ dialog: null })
    audio.play('click')
    clearInput()
    set({ paused: !s.paused })
  },
  restart: () => {
    audio.play('click')
    resetPlayer(SPAWN)
    resetBunny()
    resetHamza()
    resetRide()
    resetHamzaLines()
    cam.dist = 7.5
    player.sitting = false
    clearInput()
    audio.resetMusic()
    set({ ...initial(), phase: 'intro', wishStatus: readSent() ? 'sent' : 'idle' })
  },

  // ---------- settings ----------
  toggleMusic: () => { const on = !get().musicOn; audio.setMusic(on); set({ musicOn: on }) },
  toggleMute: () => { const m = !get().muted; audio.setMuted(m); set({ muted: m }) },
  setQuality: (q) => set({ quality: q }),
  toggleMap: () => set({ showMap: !get().showMap }),

  // ---------- UI helpers ----------
  notify: (title, text, emoji = '✨') => {
    const id = ++noteId
    set((s) => ({ notifications: [...s.notifications.slice(-3), { id, title, text, emoji }] }))
    setTimeout(() => set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })), 3800)
  },
  showBanner: (title, subtitle, emoji) => {
    set({ banner: { title, subtitle, emoji, id: ++noteId } })
    const id = noteId
    setTimeout(() => { if (get().banner?.id === id) set({ banner: null }) }, 3200)
  },
  unlockAchievement: (key) => {
    if (get().achievements[key]) return
    const a = ACHIEVEMENTS[key]
    set((s) => ({ achievements: { ...s.achievements, [key]: true } }))
    setTimeout(() => audio.play('achievement'), 250)
    get().notify(`Achievement: ${a.name}`, a.desc, a.emoji)
  },
  say: (speaker, lines, emoji = '💬', onClose = null) => {
    audio.talk()
    set({ dialog: { speaker, emoji, lines: Array.isArray(lines) ? lines : [lines], index: 0, onClose } })
  },
  advanceDialog: () => {
    const d = get().dialog
    if (!d) return
    audio.play('click')
    if (d.index < d.lines.length - 1) { audio.talk(); set({ dialog: { ...d, index: d.index + 1 } }) }
    else { set({ dialog: null }); d.onClose?.() }
  },
  closeDialog: () => { const d = get().dialog; set({ dialog: null }); d?.onClose?.() },
  openPanel: (panel, shopTab) => {
    audio.play('pop')
    clearInput()
    if (panel === 'shop' || panel === 'customize') {
      // pose for the camera: keep the current angle if it's clear, otherwise turn to the nearest clear one
      const colliders = get().scene === 'town' ? COLLIDERS_TOWN : COLLIDERS_SECRET
      const active = (c) => (c === 'locked' ? !get().unlocked : true)
      const o = { x: player.x, y: 1.0, z: player.z }
      let bestYaw = cam.yaw, bestDist = -1
      for (const off of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.6, -2.6, Math.PI]) {
        const y = cam.yaw + off
        const d = { x: Math.sin(y + 0.3) * Math.cos(0.14), y: Math.sin(0.14), z: Math.cos(y + 0.3) * Math.cos(0.14) } // close-up sits at +0.3
        const free = raycastBoxes(o, d, 4.5, colliders, active)
        if (free > bestDist + 0.01) { bestDist = free; bestYaw = y }
        if (free >= 4.5) break
      }
      cam.yaw = bestYaw
      player.facing = bestYaw
      playAction('wave', 1)
    }
    set({ panel, shopTab: shopTab || get().shopTab })
  },
  closePanel: () => { audio.play('click'); set({ panel: null }) },
  setShopTab: (t) => { audio.play('click'); set({ shopTab: t }) },
  closeReveal: () => {
    audio.play('click')
    const r = get().reveal
    set({ reveal: null })
    if (r?.type === 'key' && get().keys.every(Boolean)) {
      get().notify('All keys found!', 'The Secret House gate is waiting for you…', '🗝️')
    }
  },
  setNearby: (id) => { if (get().nearby !== id) set({ nearby: id }) },

  // ---------- world ----------
  setLocation: (loc) => {
    const s = get()
    if (s.location === loc) return
    set({ location: loc })
    if (loc !== 'town' && !s.discovered[loc]) {
      const discovered = { ...s.discovered, [loc]: true }
      set({ discovered })
      audio.play('discover')
      const subs = { cafe: 'Smells like caffeine and gossip', park: 'Fresh air, flowers and hidden things', shops: 'Your wallet is already nervous', secret: 'Something magical is locked in here…' }
      get().showBanner(LOCATIONS[loc].name, subs[loc] || 'New location discovered', LOCATIONS[loc].emoji)
      if (Object.keys(discovered).length >= 5) get().unlockAchievement('explorer')
    }
  },

  collect: (type, index) => {
    const s = get()
    const arr = type === 'heart' ? [...s.hearts] : [...s.keys]
    if (arr[index]) return
    arr[index] = true
    audio.play(type === 'heart' ? 'heart' : 'key')
    playAction('cheer', 1.4)
    set({ [type === 'heart' ? 'hearts' : 'keys']: arr, reveal: { type, index } })
    if (arr.every(Boolean)) get().unlockAchievement(type === 'heart' ? 'heartCollector' : 'keyMaster')
  },

  markTalked: (id) => {
    const talked = { ...get().talked, [id]: true }
    set({ talked })
    if (SOCIAL_IDS.every((k) => talked[k])) get().unlockAchievement('social')
  },

  interact: (it) => {
    const s = get()
    playAction('wave', 1)
    switch (it.kind) {
      case 'line': {
        const seen = { ...s.bedroomSeen, [it.id]: true }
        set({ bedroomSeen: seen })
        if (Object.keys(BEDROOM_LINES).every((k) => seen[k])) get().unlockAchievement('nosy')
        get().say(`${FRIEND_NAME}'s inner voice`, BEDROOM_LINES[it.id], '💭', it.id === 'wardrobe' ? () => get().openPanel('customize', 'outfit') : null)
        break
      }
      case 'npc':
        get().markTalked(it.id)
        get().say(NPCS[it.id].name, NPCS[it.id].line, '🙂')
        break
      case 'barista':
        get().markTalked('barista')
        get().say(CAFE.baristaName, CAFE.baristaGreeting, '🐰', () => get().openPanel('cafe'))
        break
      case 'hamza':
        get().talkHamza()
        break
      case 'shop': {
        if (it.id === 'icecream') { get().iceCreamCounter(); break }
        const shop = SHOPS[it.id]
        if (s.shopDay === 'shopping' || it.id === 'shoes') {
          // Shopping Day: browse the shelves (buying needs Hamza, the official bag carrier)
          get().markTalked(it.id)
          const line = s.shopDay === 'shopping' ? `Welcome in, ${FRIEND_NAME}! Have a look around. 🛍️` : shop.line
          get().say(`${shop.keeper} · ${shop.name}`, line, '🛍️', () => get().openBrowse(it.id))
          break
        }
        get().markTalked(it.id)
        const tab = { clothing: 'outfit', accessories: 'hat', gifts: 'bag' }[it.id]
        get().say(`${shop.keeper} · ${shop.name}`, shop.line, '🛍️', () => get().openPanel('shop', tab))
        break
      }
      case 'egg': {
        const egg = EASTER_EGGS[it.id]
        const first = !s.eggs[it.id]
        const eggs = { ...s.eggs, [it.id]: true }
        set({ eggs })
        if (first) {
          audio.play('discover')
          get().notify('Secret found!', `${Object.keys(eggs).length} hidden secrets discovered`, '🥚')
          if (Object.keys(eggs).length >= 5) get().unlockAchievement('eggHunter')
        }
        get().say(egg.title, egg.text, '🤫')
        break
      }
      case 'gate': {
        const count = s.keys.filter(Boolean).length
        if (s.unlocked) get().say('Secret House', 'The gate is wide open. Follow the glowing path!', '✨')
        else if (count < 3) { audio.play('pop', { rate: 0.6 }); get().say('Secret House', SECRET_HOUSE.lockedLine(count), '🔒') }
        else {
          audio.play('unlock')
          playAction('cheer', 1.6)
          set({ unlocked: true })
          get().say('Secret House', SECRET_HOUSE.unlockLine, '🔓')
          get().notify('Secret House unlocked!', 'Follow the glowing path to the door', '🔓')
        }
        break
      }
      case 'door':
        if (!s.unlocked) get().say('Secret House', SECRET_HOUSE.lockedLine(s.keys.filter(Boolean).length), '🔒')
        else get().enterSecret()
        break
      case 'gift':
        if (s.giftStage === 'closed') get().openGift()
        break
      case 'wish':
        get().openWishes()
        break
      case 'bunny':
        audio.play('pop')
        clearInput()
        set({ panel: 'bunny' })
        break
      default:
    }
  },

  // ---------- cafe ----------
  orderDrink: (id) => {
    if (get().brewing) return
    audio.play('ding')
    set({ brewing: { id, step: 0 } })
    setTimeout(() => audio.play('brew'), 300)
    CAFE.preparingSteps.forEach((_, i) => setTimeout(() => {
      const b = get().brewing
      if (b) set({ brewing: { ...b, step: i } })
    }, i * 800))
    setTimeout(() => {
      const drink = CAFE.menu.find((d) => d.id === id)
      const drinks = { ...get().drinks, [id]: true }
      audio.play('ding')
      playAction('drink', 1.8)
      set({ brewing: null, panel: null, heldDrink: id, drinks })
      get().notify(`You got a ${drink.name}!`, drink.description, '☕')
      get().unlockAchievement('caffeinated')
      if (CAFE.menu.every((d) => drinks[d.id])) get().unlockAchievement('connoisseur')
      get().say(CAFE.baristaName, CAFE.served, '🐰')
    }, CAFE.preparingSteps.length * 800 + 400)
  },

  // ---------- customisation ----------
  setLook: (patch) => {
    audio.play('pop', { rate: 1 + Math.random() * 0.3 })
    set((s) => ({ look: { ...s.look, ...patch } }))
    if (get().panel === 'shop') get().unlockAchievement('fashionista')
  },

  // ---------- secret house ----------
  enterSecret: () => {
    audio.play('whoosh')
    clearInput()
    set({ fading: true })
    setTimeout(() => {
      resetPlayer(SECRET_SPAWN)
      set({ scene: 'secret', location: 'secret', nearby: null })
      audio.play('magic')
      setTimeout(() => set({ fading: false }), 300)
    }, 900)
  },

  openGift: () => {
    audio.play('magic')
    audio.playFinaleMusic()
    clearInput()
    player.x = -1.7; player.z = -1.2; player.facing = Math.atan2(1.7, -1.3)
    playAction('cheer', 3)
    set({ phase: 'finale', giftStage: 'opening', dialog: null, panel: null, nearby: null })
    setTimeout(() => audio.play('reward'), 1200)
    setTimeout(() => {
      set({ giftStage: 'letter' })
      get().unlockAchievement('theEnd')
    }, 4200)
  },

  // ---------- bunny companion ----------
  meetBunny: () => {
    if (get().bunnyMet) return
    audio.play('discover')
    set({ bunnyMet: true })
    get().say(BUNNY.meetSpeaker, BUNNY.meet, '🐰')
  },
  petBunny: () => {
    audio.play('heart', { volume: 0.5 })
    playAction('wave', 1.2)
    bunnyAction('happy', 1.1)
    set({ panel: null })
    get().notify(BUNNY.pet.label, BUNNY.pet.note, BUNNY.pet.emoji)
  },
  feedBunny: () => {
    audio.play('pop', { rate: 0.8 })
    playAction('wave', 1.2)
    bunny.facing = Math.atan2(player.x - bunny.x, player.z - bunny.z)
    bunnyAction('eat', 2.6)
    set({ panel: null })
    get().notify(BUNNY.feed.label, BUNNY.feed.note, BUNNY.feed.emoji)
  },
  sitBunny: () => {
    audio.play('click')
    bunnySit()
    set({ panel: null })
    get().notify(BUNNY.sit.label, BUNNY.sit.note, BUNNY.sit.emoji)
  },

  // ---------- shopping day with Hamza ----------
  talkHamza: () => {
    const s = get()
    const H = SHOPPING_DAY
    if (s.shopDay === 'idle' || s.shopDay === 'done') {
      hamzaAction('wave', 1.4)
      get().say(H.name, s.shopRounds ? H.inviteAgain : H.invite, '😄', () => get().startShopping())
    } else if (s.shopDay === 'shopping') {
      if (!s.purchases.length) {
        // something new to say, or just a happy laugh
        const line = hamzaLine('explore')
        hamzaAction(line ? 'laugh' : 'cheer', 1.2)
        if (line) get().say(H.name, line, '😄')
      } else {
        audio.play('pop')
        clearInput()
        set({ panel: 'hamza', hamzaQuote: hamzaLine('explore') })
      }
    } else if (s.shopDay === 'icecream') {
      const line = hamzaLine('craving')
      hamzaAction(line ? 'laugh' : 'cheer', 1.2)
      if (line) get().say(H.name, line, '😋')
    }
  },
  startShopping: () => {
    audio.play('discover')
    resetHamzaLines()
    hamza.bags = ['#f7a8c4']
    hamza.mode = 'following'
    hamza.iceCream = null; hamza.giving = false; hamza.sitting = false; hamza.eatK = 0
    hamzaAction('cheer', 1.2)
    playAction('cheer', 1.2)
    set({ shopDay: 'shopping', purchases: [], flavour: null, iceEaten: 0, giftOpened: false })
    get().notify('Shopping Day!', SHOPPING_DAY.startNote, '🛍️')
  },
  openBrowse: (shopId) => {
    audio.play('pop')
    clearInput()
    set({ panel: 'browse', browseShop: shopId })
  },
  buyItem: (shopId, itemId) => {
    const s = get()
    const H = SHOPPING_DAY
    if (s.shopDay !== 'shopping') return
    if (s.purchases.some((p) => p.item === itemId)) return
    if (hamza.bags.length >= H.maxBags) {
      set({ panel: null })
      hamzaAction('hoist', 1.2)
      const line = hamzaLine('full')
      if (line) get().say(H.name, line, '😄')
      return
    }
    const item = H.shops[shopId].items.find((i) => i.id === itemId)
    hamza.bags = [...hamza.bags, H.shops[shopId].color]
    const n = hamza.bags.length
    audio.play('reward')
    playAction('cheer', 1.2)
    set({ panel: null, purchases: [...s.purchases, { shop: shopId, item: itemId }] })
    get().notify(`${item.name}!`, `Paid with ${item.price}. Hamza now carries ${n} bags.`, item.emoji)
    // Hamza proudly shows off the growing pile
    hamzaAction(n % 2 || n >= H.maxBags ? 'hoist' : 'cheer', 1.2)
    // the last bag: he shows off the whole rainbow of bags, then suggests ice cream
    const lines = (n >= H.maxBags ? [hamzaLine('showOff') || hamzaLine('bought'), hamzaLine('full')] : [hamzaLine('bought'), n >= 4 ? hamzaLine('nudge') : null]).filter(Boolean)
    if (lines.length) setTimeout(() => { if (!get().dialog && get().shopDay === 'shopping') get().say(H.name, lines, '😄') }, 650)
  },
  keepShopping: () => { audio.play('click'); hamzaAction('cheer', 1.1); set({ panel: null }) },
  iceCreamBreak: () => {
    audio.play('pop')
    set({ panel: null, shopDay: 'icecream' })
    hamzaAction('cheer', 1.2)
    const line = hamzaLine('toKiosk')
    if (line) get().say(SHOPPING_DAY.name, line, '😋')
    get().notify('Ice cream break!', `Meet Captain Cone at ${SHOPS.icecream.name}`, '🍦')
  },
  iceCreamCounter: () => {
    const s = get()
    const shop = SHOPS.icecream
    get().markTalked('icecream')
    if (s.shopDay === 'icecream' || (s.shopDay === 'shopping' && s.purchases.length)) {
      get().say(`${shop.keeper} · ${shop.name}`, 'Two cones for the shopping champions? Coming right up! 🍦', '🍦', () => { audio.play('pop'); clearInput(); set({ panel: 'flavour' }) })
    } else if (s.shopDay === 'shopping') {
      const line = hamzaLine('needPurchase')
      if (line) get().say(SHOPPING_DAY.name, line, '😄')
      else { hamzaAction('cheer', 1.1); get().say(`${shop.keeper} · ${shop.name}`, shop.line, '🍦') }
    } else get().say(`${shop.keeper} · ${shop.name}`, shop.line, '🍦')
  },
  pickFlavour: (id) => {
    const H = SHOPPING_DAY
    audio.play('ding')
    clearInput()
    set({ panel: null, flavour: id, fading: true, shopDay: 'eating', iceEaten: 0 })
    setTimeout(() => {
      // sit down together on the bench in front of the kiosk
      const { ifra, hamza: hz, facing } = BENCH_SEATS
      player.x = ifra.x; player.z = ifra.z; player.y = 0; player.vy = 0; player.grounded = true
      player.facing = facing; player.speed = 0; player.sitting = true; player.actionT = 0
      placeHamza(hz.x, hz.z, facing)
      hamza.mode = 'seated'; hamza.sitting = true; hamza.iceCream = H.hamzaFlavour.color; hamza.eatK = 0
      cam.yaw = Math.PI; cam.pitch = 0.3
      set({ nearby: null })
      setTimeout(() => set({ fading: false }), 300)
      setTimeout(() => get().benchChat(0), 1100)
    }, 900)
  },
  benchChat: (i) => {
    const s = get()
    const H = SHOPPING_DAY
    const flavour = H.flavours.find((f) => f.id === s.flavour)?.name || 'Strawberry'
    const chat = H.chat(flavour, hamza.bags.length)
    if (i >= chat.length) return get().giveGift()
    const line = chat[i]
    // both nibble away at their ice cream as they talk
    const k = Math.min(0.92, (i + 1) / chat.length)
    hamza.eatK = k
    set({ iceEaten: k })
    if (line.who === 'hamza') hamzaAction(i % 2 ? 'laugh' : 'wave', 1.2)
    get().say(line.who === 'hamza' ? H.name : FRIEND_NAME, line.text, line.who === 'hamza' ? '😄' : '💗', () => setTimeout(() => get().benchChat(i + 1), 250))
  },
  giveGift: () => {
    audio.play('magic')
    // Hamza stands up and holds out one more (golden) bag
    placeHamza(18.85, 1.5, Math.atan2(BENCH_SEATS.ifra.x - 18.85, BENCH_SEATS.ifra.z - 1.5))
    Object.assign(hamza, { mode: 'giving', sitting: false, iceCream: null, giving: true })
    player.facing = Math.atan2(18.85 - player.x, 1.5 - player.z)
    set({ shopDay: 'gift', giftOpened: false, giftReady: false, iceEaten: 1 })
    // let her see him holding out the glowing bag for a moment before it opens up
    setTimeout(() => { if (get().shopDay === 'gift') set({ giftReady: true }) }, 1800)
  },
  openShopGift: () => {
    if (get().giftOpened) return
    audio.play('reward')
    setTimeout(() => audio.play('heart', { volume: 0.6 }), 700)
    hamzaAction('cheer', 1.4)
    set({ giftOpened: true })
  },
  finishShopDay: () => {
    audio.play('click')
    Object.assign(hamza, { giving: false, mode: 'posing' })
    hamzaAction('cheer', 1.4)
    // stand up from the bench
    player.sitting = false
    player.x = BENCH_SEATS.ifra.x; player.z = 1.25; player.facing = Math.PI
    playAction('cheer', 1.4)
    set((st) => ({ shopDay: 'done', shopRounds: st.shopRounds + 1, flavour: null, iceEaten: 0 }))
    // the day isn't over yet: he suggests a bicycle ride
    get().say(SHOPPING_DAY.name, BIKE_RIDE.suggest, '🚲', () => setTimeout(() => get().startRide(), 200))
  },

  // ---------- the bicycle ride ----------
  startRide: () => {
    audio.play('pop')
    setTimeout(() => audio.play('ding', { volume: 0.5 }), 350)
    resetRide()
    startMount(true)
    cam.dist = 9
    set({ ride: 'mounting', rideNext: 0, pose: null, photo: null, sunset: false, endingCard: false })
  },
  // called every frame by the ride scene: mirrors the ride stage and checks the stops
  rideTick: () => {
    const s = get()
    if (ride.stage !== s.ride && !(s.ride === 'ending' || s.ride === 'photo')) {
      const first = s.ride === 'mounting' && ride.stage === 'riding' && ride.next === 0 && !s.photo
      set({ ride: ride.stage })
      if (first) {
        get().say(SHOPPING_DAY.name, BIKE_RIDE.start, '🚲', () => get().notify('Bicycle ride', s.isTouch ? BIKE_RIDE.controls.touch : BIKE_RIDE.controls.desktop, '🚲'))
      }
    }
    if (ride.stage !== 'riding' || s.dialog || s.paused) return
    const st = RIDE_STOPS[ride.next]
    if (!st || Math.hypot(player.x - st.x, player.z - st.z) > st.r) return
    ride.reached[st.id] = true
    ride.next += 1
    set({ rideNext: ride.next })
    if (st.id === 'viewpoint') return get().startEnding()
    audio.play('discover')
    if (st.id === 'bridge') setTimeout(() => audio.play('ding', { volume: 0.6 }), 400)
    get().showBanner(st.name, BIKE_RIDE.stops[st.id], st.emoji)
    hamzaAction('cheer', 1)
  },
  // stop wherever she is on the route (at one of the stops) and get off for a photo
  photoStop: () => {
    if (ride.stage !== 'riding') return
    audio.play('click')
    dismount()
    // stand side by side facing the camera
    const f = ride.ifraBike.facing + Math.PI
    const rx = Math.cos(f), rz = -Math.sin(f)
    // a step in front of the parked bikes, so they're not hidden behind them
    const mx = (player.x + hamza.x) / 2 + Math.sin(f) * 1.5, mz = (player.z + hamza.z) / 2 + Math.cos(f) * 1.5
    const spot = { x: mx, z: mz }
    resolveCollisions(spot, 0.9, COLLIDERS_TOWN, (c) => (c === 'locked' ? !get().unlocked : true))
    player.x = spot.x - rx * 0.55; player.z = spot.z - rz * 0.55; player.facing = f
    placeHamza(spot.x + rx * 0.55, spot.z + rz * 0.55, f)
    hamza.mode = 'posing'
    cam.yaw = f
    ride.stage = 'photo'
    set({ ride: 'photo', panel: 'pose', pose: null, hamzaQuote: hamzaLine('photo') })
  },
  strikePose: (id) => {
    audio.play('click')
    set({ dialog: null, pose: id })
    playAction(id, 3.2)
    hamzaAction(id, 3.2)
    // a short beat for the pose to land, then the shutter
    setTimeout(() => { if (get().pose === id) { audio.play('pop'); set((st) => ({ photoRequest: st.photoRequest + 1 })) } }, 900)
  },
  photoTaken: (url) => {
    const at = stopAt(player.x, player.z)
    audio.play('reward', { volume: 0.5 })
    set({ photo: { url, stop: at ? at.name : 'Somewhere lovely' } })
  },
  closePhoto: () => { audio.play('click'); set({ photo: null, pose: null }) },
  keepRiding: () => {
    audio.play('click')
    set({ panel: null, photo: null, pose: null, ride: 'mounting', dialog: null })
    hamzaAction('cheer', 1)
    remount()
    const line = hamzaLine('remount')
    if (line) get().notify(SHOPPING_DAY.name, line, '🚲')
  },
  // the last stop: sunset, standing together at the railing
  startEnding: () => {
    ride.stage = 'ending'
    set({ ride: 'ending', fading: true })
    audio.play('whoosh')
    audio.playFinaleMusic()
    setTimeout(() => {
      dismount()
      hamza.mode = 'posing'
      // bikes parked on the deck behind them, the two of them at the railing looking out at the sky
      parkAt({ x: VIEWPOINT.x, z: VIEWPOINT.z - 0.8 }, Math.PI * 0.5, 1)
      ride.ifraBike.x = VIEWPOINT.x - 4.6; ride.ifraBike.z = VIEWPOINT.z + 0.6; ride.ifraBike.facing = 0.15
      ride.hamzaBike.x = VIEWPOINT.x - 3.4; ride.hamzaBike.z = VIEWPOINT.z + 0.2; ride.hamzaBike.facing = 0.25
      player.x = VIEWPOINT.x - 0.55; player.z = VIEWPOINT.z + 3.6; player.facing = 0; player.speed = 0
      placeHamza(VIEWPOINT.x + 0.55, VIEWPOINT.z + 3.6, 0)
      hamza.mode = 'posing'
      // behind them, looking past them into the sunset
      cam.yaw = Math.PI + 0.3
      cam.pitch = 0.2
      set({ fading: false, sunset: true })
      // a quiet moment first, then he turns to her
      setTimeout(() => {
        if (get().ride !== 'ending') return
        hamza.facing = -Math.PI / 2
        player.facing = Math.PI / 2
        get().say(SHOPPING_DAY.name, [BIKE_RIDE.endingArrive], '🌅', () => setTimeout(() => {
          get().say(SHOPPING_DAY.name, BIKE_RIDE.ending, '❤️', () => {
            hamza.facing = 0; player.facing = 0
            setTimeout(() => { audio.play('heart', { volume: 0.6 }); set({ endingCard: true }) }, 700)
          })
        }, 2200))
      }, 3800)
    }, 900)
  },
  // leave the ride (from the HUD) or close the ending card
  endRide: () => {
    const ending = get().ride === 'ending'
    audio.play('whoosh')
    clearInput()
    set({ fading: true, endingCard: false, panel: null, dialog: null })
    setTimeout(() => {
      if (player.riding || ride.stage === 'riding' || ride.stage === 'mounting') dismount()
      resetRide()
      cam.dist = 7.5
      player.y = 0
      // Hamza heads home to his spot by the street sign
      placeHamza(HAMZA_SPOT.x, HAMZA_SPOT.z, HAMZA_SPOT.facing)
      hamza.mode = 'waiting'
      hamza.bags = []
      if (ending) audio.resetMusic()
      set({ ride: 'none', sunset: false, fading: false, photo: null, pose: null, rideDone: get().rideDone || ending })
      if (ending) get().notify('A little memory', 'Saved forever in this little world ❤️', '💗')
    }, 900)
  },

  // ---------- wishing garden ----------
  enterGarden: () => {
    audio.play('whoosh')
    clearInput()
    set({ fading: true })
    setTimeout(() => {
      resetPlayer(GARDEN_SPAWN)
      set({ scene: 'garden', location: 'garden', phase: 'playing', nearby: null, dialog: null, panel: null, letterSeen: true, gardenIntro: true, celebrate: false })
      audio.play('magic')
      setTimeout(() => set({ fading: false }), 300)
    }, 900)
  },
  closeGardenIntro: () => { audio.play('click'); clearInput(); set({ gardenIntro: false }) },
  backToLetter: () => {
    audio.play('whoosh')
    clearInput()
    set({ fading: true, panel: null })
    setTimeout(() => {
      resetPlayer(SECRET_SPAWN)
      player.x = -1.7; player.z = -1.2; player.facing = Math.atan2(1.7, -1.3)
      set({ scene: 'secret', location: 'secret', phase: 'finale', giftStage: 'letter', nearby: null, celebrate: false, gardenIntro: false })
      setTimeout(() => set({ fading: false }), 300)
    }, 900)
  },
  openWishes: () => {
    const s = get()
    audio.play('pop')
    clearInput()
    // whichever orb or the pond she uses, it always opens the next wish in order (Wish One first), then the review page
    set({ panel: 'wishes', wishStep: Math.min(s.wishProgress, 3), wishError: s.wishStatus === 'error' ? s.wishError : null })
  },
  setWish: (i, text) => set((s) => {
    const wishes = [...s.wishes]
    wishes[i] = text
    return { wishes }
  }),
  setWishStep: (step) => {
    const s = get()
    let progress = s.wishProgress
    // "Next" on the wish she's up to (once it's written) moves the shared sequence on by one
    if (step === s.wishStep + 1 && s.wishStep === progress && progress < 3 && s.wishes[progress].trim()) progress += 1
    // never skip ahead to a wish (or the review) she hasn't reached yet
    if (step < 0 || step > progress) return
    audio.play('click')
    set({ wishStep: step, wishProgress: progress })
  },
  wishLater: () => { audio.play('click'); set({ panel: null }) },
  submitWishes: async () => {
    const s = get()
    // nothing leaves the device until she presses Submit, and only once
    if (s.wishStatus === 'sending' || s.wishStatus === 'sent') return
    const wishes = s.wishes.map((w) => w.trim())
    if (wishes.some((w) => !w)) return
    set({ wishStatus: 'sending', wishError: null })
    let res = null, data = {}
    try {
      res = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: s.wishId, wishes }),
      })
      data = await res.json().catch(() => ({}))
    } catch {
      res = null
    }
    if (res && (res.ok || data.error === 'duplicate')) {
      try { localStorage.setItem(SENT_KEY, data.sentAt || new Date().toISOString()) } catch { /* private mode */ }
      audio.play('reward')
      playAction('cheer', 2.5)
      // forget the text on this device once it's delivered
      set({ wishStatus: 'sent', wishes: ['', '', ''], panel: null, celebrate: true })
    } else {
      set({ wishStatus: 'error', wishError: data.error === 'not_configured' ? 'notConfigured' : 'failed' })
    }
  },
  closeCelebration: () => { audio.play('click'); set({ celebrate: false }) },
}))

// Derived helpers ------------------------------------------------------------
export function getQuests(s) {
  const discoveredCount = Object.keys(s.discovered).length
  const list = [
    { id: 'explore', text: QUESTS.explore, done: discoveredCount >= 3 },
    { id: 'cafe', text: QUESTS.cafe, done: Object.keys(s.drinks).length > 0 },
    { id: 'keys', text: `${QUESTS.keys} (${s.keys.filter(Boolean).length}/3)`, done: s.keys.every(Boolean) },
    { id: 'unlock', text: QUESTS.unlock, done: s.unlocked },
    { id: 'enter', text: QUESTS.enter, done: s.scene === 'secret' },
    { id: 'gift', text: QUESTS.gift, done: s.giftStage !== 'closed' },
  ]
  const current = list.find((q) => !q.done) || { id: 'done', text: QUESTS.done, done: true }
  return { list, current }
}

export const isBusy = (s) => s.paused || !!s.dialog || !!s.panel || !!s.reveal || s.fading || s.gardenIntro || s.celebrate || s.shopDay === 'eating' || s.shopDay === 'gift' || s.ride === 'mounting' || s.ride === 'ending' || s.phase !== 'playing'
