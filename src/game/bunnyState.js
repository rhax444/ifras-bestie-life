// The bunny companion: mutable per-frame state + its brain (outside React, like the player).
//
// How following works: Ifra leaves a trail of "breadcrumbs" as she walks. The bunny hops along
// that trail, so it goes around the same buildings and through the same doors she did and can't
// cut through walls. It also collides with the world, and if it ever gets stuck or left far
// behind it quietly pops back in right behind her, so it never gets lost.
import { player } from './playerState'
import { COLLIDERS_TOWN, BUNNY_HOME, regionAt, groundHeight } from './layout'
import { resolveCollisions } from './collision'

export const bunny = {
  x: BUNNY_HOME.x, z: BUNNY_HOME.z, y: 0, facing: BUNNY_HOME.facing,
  mode: 'waiting', // waiting | noticed | following
  speed: 0,
  hop: 0, // hop phase (radians)
  hopH: 0, // current hop height
  sitting: false,
  action: null, // 'happy' | 'eat' | 'notice'
  actionT: 0,
  nose: 0, earL: 0, earR: 0, // little idle twitches
  twitchT: 1.5,
  stuckT: 0,
  sitSide: 1,
  idleT: 0,
}

const trail = []
const RADIUS = 0.24
const FOLLOW_DIST = 1.35 // comfy gap behind her
const SIT_DIST = 0.95
const pos = { x: 0, z: 0 }
const unlockedRef = { v: false }

export function resetBunny() {
  Object.assign(bunny, {
    x: BUNNY_HOME.x, z: BUNNY_HOME.z, y: 0, facing: BUNNY_HOME.facing, mode: 'waiting', speed: 0, hop: 0, hopH: 0,
    sitting: false, action: null, actionT: 0, stuckT: 0, idleT: 0,
  })
  trail.length = 0
}

export function bunnyAction(action, t) {
  bunny.action = action
  bunny.actionT = t
  bunny.sitting = false
}

function angleLerp(a, b, k) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI
  if (d < -Math.PI) d += Math.PI * 2
  return a + d * k
}

// Pop the bunny in just behind Ifra, on a free spot
function snapBehindPlayer() {
  for (const off of [0, 0.7, -0.7, 1.4, -1.4, Math.PI]) {
    const a = player.facing + Math.PI + off
    pos.x = player.x + Math.sin(a) * FOLLOW_DIST
    pos.z = player.z + Math.cos(a) * FOLLOW_DIST
    resolveCollisions(pos, RADIUS, COLLIDERS_TOWN, () => true)
    if (Math.hypot(pos.x - player.x, pos.z - player.z) < FOLLOW_DIST + 0.6) break
  }
  bunny.x = pos.x; bunny.z = pos.z
  trail.length = 0
  bunny.stuckT = 0
}

// Hop toward (tx, tz) at `speed`. Returns distance still to go.
function hopToward(tx, tz, speed, dt) {
  const dx = tx - bunny.x, dz = tz - bunny.z
  const d = Math.hypot(dx, dz)
  if (d < 1e-3) return 0
  const step = Math.min(d, speed * dt)
  pos.x = bunny.x + (dx / d) * step
  pos.z = bunny.z + (dz / d) * step
  resolveCollisions(pos, RADIUS, COLLIDERS_TOWN, (c) => c !== 'locked' || !unlockedRef.v)
  const moved = Math.hypot(pos.x - bunny.x, pos.z - bunny.z)
  bunny.x = pos.x; bunny.z = pos.z
  bunny.facing = angleLerp(bunny.facing, Math.atan2(dx, dz), Math.min(1, dt * 10))
  bunny.speed = moved / Math.max(dt, 1e-4)
  // blocked while trying to move -> count towards "stuck"
  bunny.stuckT = moved < step * 0.3 ? bunny.stuckT + dt : Math.max(0, bunny.stuckT - dt * 2)
  return d - step
}

// Called every frame from the Bunny component. Returns true the moment the bunny first meets Ifra.
export function updateBunny(dt, { unlocked, busy, scene }) {
  unlockedRef.v = unlocked
  let met = false
  if (bunny.actionT > 0) { bunny.actionT -= dt; if (bunny.actionT <= 0) bunny.action = null }

  // little idle twitches: nose wiggle all the time, an ear flick now and then
  bunny.twitchT -= dt
  if (bunny.twitchT < 0) {
    bunny.twitchT = 1.2 + Math.random() * 2.5
    if (Math.random() < 0.5) bunny.earL = 1
    else bunny.earR = 1
  }
  bunny.earL = Math.max(0, bunny.earL - dt * 3)
  bunny.earR = Math.max(0, bunny.earR - dt * 3)
  bunny.speed = 0

  if (scene !== 'town') return false
  const distP = Math.hypot(player.x - bunny.x, player.z - bunny.z)

  if (bunny.mode === 'waiting') {
    // she steps out of her house and the bunny spots her
    if (regionAt(player.x, player.z) !== 'bedroom' && distP < 9) {
      bunny.mode = 'noticed'
      bunnyAction('notice', 1.4)
      met = true
    } else {
      bunny.facing = angleLerp(bunny.facing, Math.atan2(player.x - bunny.x, player.z - bunny.z), Math.min(1, dt * 1.5))
    }
  } else if (bunny.mode === 'noticed') {
    bunny.facing = angleLerp(bunny.facing, Math.atan2(player.x - bunny.x, player.z - bunny.z), Math.min(1, dt * 6))
    if (bunny.action !== 'notice') {
      // excited hop over to her
      if (hopToward(player.x, player.z, 5.2, dt) <= FOLLOW_DIST) bunny.mode = 'following'
      if (bunny.stuckT > 1) bunny.mode = 'following'
    }
  } else {
    // ---- following ----
    // drop breadcrumbs as she moves
    const last = trail[trail.length - 1]
    if (!last || Math.hypot(player.x - last.x, player.z - last.z) > 0.4) {
      trail.push({ x: player.x, z: player.z })
      if (trail.length > 160) trail.shift()
    }
    // breadcrumbs already behind the bunny (or right next to Ifra) aren't needed
    while (trail.length && Math.hypot(trail[0].x - bunny.x, trail[0].z - bunny.z) < 0.35) trail.shift()

    // never get lost: far behind, stuck, or on the wrong side of a wall -> pop in behind her
    if (distP > 16 || bunny.stuckT > 1.6) snapBehindPlayer()

    const eating = bunny.action === 'eat'
    if (distP > FOLLOW_DIST + 0.15 && !eating) {
      bunny.sitting = false
      bunny.idleT = 0
      // speed up the further behind it is
      const sp = Math.min(10, 3.2 + (distP - FOLLOW_DIST) * 2.2)
      const target = trail.find((p) => Math.hypot(p.x - player.x, p.z - player.z) > FOLLOW_DIST * 0.8) || { x: player.x, z: player.z }
      if (Math.hypot(target.x - bunny.x, target.z - bunny.z) > 0.05) hopToward(target.x, target.z, sp, dt)
    } else {
      bunny.stuckT = 0
      // she's standing still: after a moment (or when asked) the bunny settles down beside her
      bunny.idleT += dt
      if (!busy && player.speed < 0.3 && bunny.idleT > 2.5 && !eating) bunny.sitting = true
      if (bunny.sitting) {
        const a = player.facing + bunny.sitSide * (Math.PI / 2) * 0.85
        const sx = player.x + Math.sin(a) * SIT_DIST, sz = player.z + Math.cos(a) * SIT_DIST
        if (Math.hypot(sx - bunny.x, sz - bunny.z) > 0.08) hopToward(sx, sz, 2.4, dt)
        else bunny.facing = angleLerp(bunny.facing, player.facing, Math.min(1, dt * 4))
      } else {
        bunny.facing = angleLerp(bunny.facing, Math.atan2(player.x - bunny.x, player.z - bunny.z), Math.min(1, dt * 5))
      }
    }
  }

  // hop animation driven by movement
  if (bunny.speed > 0.3) {
    bunny.hop += dt * (7 + bunny.speed * 1.2)
    bunny.hopH = Math.abs(Math.sin(bunny.hop)) * (0.12 + Math.min(bunny.speed, 8) * 0.025)
  } else {
    bunny.hop = 0
    bunny.hopH *= Math.max(0, 1 - dt * 12)
  }
  bunny.y = groundHeight(bunny.x, bunny.z)
  return met
}

// Ask the bunny to come sit beside her
export function bunnySit() {
  bunny.sitting = true
  bunny.idleT = 3
  bunny.sitSide = Math.random() < 0.5 ? 1 : -1
}
