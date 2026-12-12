// Hamza (Shopping Day): mutable per-frame state + movement brain, outside React like the player.
// While shopping he follows Ifra along her own footsteps (so he goes around buildings, never through
// them), keeps a polite distance, stays out of the bunny's way, and pops back in behind her if he
// is ever stuck or left far behind.
import { player } from './playerState'
import { bunny } from './bunnyState'
import { COLLIDERS_TOWN, HAMZA_SPOT, clampToIsland } from './layout'
import { resolveCollisions } from './collision'

export const hamza = {
  x: HAMZA_SPOT.x, z: HAMZA_SPOT.z, facing: HAMZA_SPOT.facing,
  mode: 'waiting', // waiting | following | seated | giving | returning
  speed: 0, walkPhase: 0,
  action: null, actionT: 0,
  bags: [], // colours of the bags he's carrying
  mood: 0,
  sitting: false, giving: false, iceCream: null, eatK: 0,
  stuckT: 0, fidgetT: 4,
}

const trail = []
const RADIUS = 0.34
const FOLLOW_DIST = 1.9
const pos = { x: 0, z: 0 }
let unlocked = false
const active = (c) => c !== 'locked' || !unlocked

export function resetHamza() {
  Object.assign(hamza, {
    x: HAMZA_SPOT.x, z: HAMZA_SPOT.z, facing: HAMZA_SPOT.facing, mode: 'waiting', speed: 0, action: null, actionT: 0,
    bags: ['#f7a8c4'], mood: 0, sitting: false, giving: false, iceCream: null, eatK: 0, stuckT: 0, fidgetT: 4, route: null,
  })
  trail.length = 0
}
resetHamza()

export function hamzaAction(action, t) {
  hamza.action = action
  hamza.actionT = t
}

export function placeHamza(x, z, facing) {
  hamza.x = x; hamza.z = z
  if (facing !== undefined) hamza.facing = facing
  hamza.speed = 0
  trail.length = 0
  hamza.stuckT = 0
}

function angleLerp(a, b, k) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI
  if (d < -Math.PI) d += Math.PI * 2
  return a + d * k
}

// Hamza loves shopping with her: he stays cheerful however many bags he carries
export function moodFor() {
  return 0
}

function snapBehindPlayer() {
  for (const off of [0.5, -0.5, 1.1, -1.1, 0, Math.PI]) {
    const a = player.facing + Math.PI + off
    pos.x = player.x + Math.sin(a) * FOLLOW_DIST
    pos.z = player.z + Math.cos(a) * FOLLOW_DIST
    resolveCollisions(pos, RADIUS, COLLIDERS_TOWN, active)
    if (Math.hypot(pos.x - player.x, pos.z - player.z) < FOLLOW_DIST + 0.6) break
  }
  hamza.x = pos.x; hamza.z = pos.z
  trail.length = 0
  hamza.stuckT = 0
}

function walkToward(tx, tz, speed, dt) {
  const dx = tx - hamza.x, dz = tz - hamza.z
  const d = Math.hypot(dx, dz)
  if (d < 1e-3) return
  const step = Math.min(d, speed * dt)
  pos.x = hamza.x + (dx / d) * step
  pos.z = hamza.z + (dz / d) * step
  resolveCollisions(pos, RADIUS, COLLIDERS_TOWN, active)
  clampToIsland(pos)
  const moved = Math.hypot(pos.x - hamza.x, pos.z - hamza.z)
  hamza.x = pos.x; hamza.z = pos.z
  hamza.facing = angleLerp(hamza.facing, Math.atan2(dx, dz), Math.min(1, dt * 9))
  hamza.speed = moved / Math.max(dt, 1e-4)
  hamza.stuckT = moved < step * 0.3 ? hamza.stuckT + dt : Math.max(0, hamza.stuckT - dt * 2)
}

// Called every frame (town scene only)
export function updateHamza(dt, { isUnlocked, busy, shopDay, talking }) {
  unlocked = isUnlocked
  // the shopping day is over (even if the goodbye was skipped): head back to the street sign
  if (hamza.mode === 'giving' && shopDay === 'done' && !talking) { hamza.giving = false; hamza.mode = 'returning' }
  if (hamza.actionT > 0) { hamza.actionT -= dt; if (hamza.actionT <= 0) hamza.action = null }
  hamza.mood = moodFor(hamza.bags.length)
  // on the bicycle ride, the ride logic moves him
  if (hamza.mode === 'riding') return
  hamza.speed = 0
  if (hamza.mode === 'posing') return
  const toP = Math.hypot(player.x - hamza.x, player.z - hamza.z)

  if (hamza.mode === 'waiting') {
    const face = toP < 7 ? Math.atan2(player.x - hamza.x, player.z - hamza.z) : HAMZA_SPOT.facing
    hamza.facing = angleLerp(hamza.facing, face, Math.min(1, dt * 4))
  } else if (hamza.mode === 'following') {
    const last = trail[trail.length - 1]
    if (!last || Math.hypot(player.x - last.x, player.z - last.z) > 0.4) {
      trail.push({ x: player.x, z: player.z })
      if (trail.length > 180) trail.shift()
    }
    while (trail.length && Math.hypot(trail[0].x - hamza.x, trail[0].z - hamza.z) < 0.4) trail.shift()
    if (toP > 18 || hamza.stuckT > 1.6) snapBehindPlayer()

    if (toP > FOLLOW_DIST + 0.2) {
      const sp = Math.min(8.5, 3.4 + (toP - FOLLOW_DIST) * 2)
      const target = trail.find((p) => Math.hypot(p.x - player.x, p.z - player.z) > FOLLOW_DIST * 0.85) || { x: player.x, z: player.z }
      walkToward(target.x, target.z, sp, dt)
    } else {
      hamza.stuckT = 0
      hamza.facing = angleLerp(hamza.facing, Math.atan2(player.x - hamza.x, player.z - hamza.z), Math.min(1, dt * 5))
    }

    // the bags are winning: little reactions now and then
    hamza.fidgetT -= dt
    if (hamza.fidgetT < 0 && !busy && !hamza.action) {
      hamza.fidgetT = 4 + Math.random() * 4
      if (hamza.bags.length >= 2) hamzaAction(Math.random() < 0.5 ? 'hoist' : 'laugh', 1.2)
    }
  }

  else if (hamza.mode === 'returning') {
    // stroll back to his spot by the street sign (around the parasol table first)
    if (!hamza.route) hamza.route = [{ x: 22, z: 0.2 }, { x: HAMZA_SPOT.x, z: HAMZA_SPOT.z }]
    const wp = hamza.route[0]
    if (Math.hypot(wp.x - hamza.x, wp.z - hamza.z) < 0.3) hamza.route.shift()
    if (!hamza.route.length || hamza.stuckT > 1.6) {
      hamza.route = null
      if (hamza.stuckT > 1.6) placeHamza(HAMZA_SPOT.x, HAMZA_SPOT.z)
      hamza.mode = 'waiting'
    } else walkToward(hamza.route[0].x, hamza.route[0].z, 3.2, dt)
  }

  // personal space: never stand inside Ifra or squash the bunny
  if (hamza.mode !== 'seated' && hamza.mode !== 'giving') {
    const dx = hamza.x - player.x, dz = hamza.z - player.z
    const d = Math.hypot(dx, dz)
    if (d < 0.85 && d > 1e-4) {
      pos.x = player.x + (dx / d) * 0.85; pos.z = player.z + (dz / d) * 0.85
      resolveCollisions(pos, RADIUS, COLLIDERS_TOWN, active)
      hamza.x = pos.x; hamza.z = pos.z
    }
  }
  const bx = bunny.x - hamza.x, bz = bunny.z - hamza.z
  const bd = Math.hypot(bx, bz)
  if (bd < 0.62 && bd > 1e-4 && bunny.mode === 'following') {
    pos.x = hamza.x + (bx / bd) * 0.62; pos.z = hamza.z + (bz / bd) * 0.62
    resolveCollisions(pos, 0.24, COLLIDERS_TOWN, active)
    bunny.x = pos.x; bunny.z = pos.z
  }
}
