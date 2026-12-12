// Bicycle ride: two bikes, Hamza riding alongside Ifra, the scenic stops and the ending.
// Mutable per-frame state, outside React like the player.
import { player } from './playerState'
import { hamza, placeHamza } from './hamzaState'
import { COLLIDERS_TOWN, RIDE_STOPS, BIKE_SPAWN, clampToIsland, groundHeight } from './layout'
import { resolveCollisions } from './collision'

export const SEAT_Y = 0.42 // rider's root height above the ground while on the saddle
const BIKE_R = 0.55
export const MAX_SPEED = 8.2
export const BOOST_SPEED = 11

const makeBike = (spot, facing) => ({ x: spot.x, z: spot.z, y: 0, facing, steer: 0, lean: 0, wheel: 0, pedal: 0, speed: 0, show: 0 })

export const ride = {
  stage: 'none', // none | mounting | riding | photo | ending
  next: 0, // index of the next stop in RIDE_STOPS
  reached: {}, // stop id -> true
  ifraBike: makeBike(BIKE_SPAWN.ifra, BIKE_SPAWN.facing),
  hamzaBike: makeBike(BIKE_SPAWN.hamza, BIKE_SPAWN.facing),
  mount: null, // { t, ifra: {from, to}, hamza: {from, to} }
  hamzaOnBike: false,
  trail: [],
  stuckT: 0,
  side: 1, // which side of Ifra Hamza rides on (+1 right, -1 left)
  hearts: 0, // 0-1, the floating hearts at the ending
}

const pos = { x: 0, z: 0 }
let unlocked = false
const active = (c) => c !== 'locked' || !unlocked

function angleLerp(a, b, k) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI
  if (d < -Math.PI) d += Math.PI * 2
  return a + d * k
}
function angleDiff(a, b) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI
  if (d < -Math.PI) d += Math.PI * 2
  return d
}

export function resetRide() {
  ride.stage = 'none'
  ride.next = 0
  ride.reached = {}
  Object.assign(ride.ifraBike, makeBike(BIKE_SPAWN.ifra, BIKE_SPAWN.facing))
  Object.assign(ride.hamzaBike, makeBike(BIKE_SPAWN.hamza, BIKE_SPAWN.facing))
  ride.mount = null
  ride.hamzaOnBike = false
  ride.trail.length = 0
  ride.stuckT = 0
  ride.hearts = 0
  player.riding = false
  player.pedal = 0
  player.lean = 0
  hamza.riding = false
  hamza.pedal = 0
  hamza.lean = 0
}

// Spawn the bikes and walk/hop both of them onto the saddles (bikes stay where they are)
export function startMount(spawn = true) {
  if (spawn) {
    Object.assign(ride.ifraBike, makeBike(BIKE_SPAWN.ifra, BIKE_SPAWN.facing))
    Object.assign(ride.hamzaBike, makeBike(BIKE_SPAWN.hamza, BIKE_SPAWN.facing))
  }
  ride.stage = 'mounting'
  hamza.mode = 'riding'
  hamza.sitting = false; hamza.giving = false; hamza.iceCream = null
  player.sitting = false
  ride.mount = {
    t: 0,
    ifra: { fx: player.x, fz: player.z, tx: ride.ifraBike.x, tz: ride.ifraBike.z },
    hamza: { fx: hamza.x, fz: hamza.z, tx: ride.hamzaBike.x, tz: ride.hamzaBike.z },
  }
}

// Both get off and stand beside their bikes (for photos and the ending)
export function dismount() {
  player.riding = false
  hamza.riding = false
  ride.hamzaOnBike = false
  for (const b of [ride.ifraBike, ride.hamzaBike]) { b.speed = 0; b.lean = 0 }
  // step off to the left of each bike
  const off = (b) => ({ x: b.x + Math.cos(b.facing) * 0.75, z: b.z - Math.sin(b.facing) * 0.75 })
  const a = off(ride.ifraBike), h = off(ride.hamzaBike)
  player.x = a.x; player.z = a.z; player.speed = 0
  placeHamza(h.x, h.z, ride.hamzaBike.facing)
  hamza.mode = 'posing'
}

export function remount() {
  startMount(false)
}

// place the two parked bikes and their riders at a given spot (used by the ending)
export function parkAt(spot, facing, gap = 1.3) {
  const rx = Math.cos(facing), rz = -Math.sin(facing) // "right" of a rider facing `facing`
  const ib = ride.ifraBike, hb = ride.hamzaBike
  Object.assign(ib, { x: spot.x - rx * gap * 1.6, z: spot.z - rz * gap * 1.6, facing, speed: 0, lean: 0 })
  Object.assign(hb, { x: spot.x + rx * gap * 1.6, z: spot.z + rz * gap * 1.6, facing, speed: 0, lean: 0 })
}

function snapHamzaBeside() {
  const f = player.facing
  for (const side of [ride.side, -ride.side]) {
    for (const back of [0.4, 1.6, 2.8]) {
      pos.x = player.x + Math.cos(f) * 1.7 * side - Math.sin(f) * back
      pos.z = player.z - Math.sin(f) * 1.7 * side - Math.cos(f) * back
      resolveCollisions(pos, BIKE_R, COLLIDERS_TOWN, active)
      clampToIsland(pos)
      if (Math.hypot(pos.x - player.x, pos.z - player.z) < 3.4) {
        const hb = ride.hamzaBike
        hb.x = pos.x; hb.z = pos.z; hb.facing = f
        ride.stuckT = 0
        ride.trail.length = 0
        return
      }
    }
  }
}

// Player bike physics (called from Player while riding). `mv` is the camera-relative input vector.
export function rideStep(dt, tx, tz, throttle, boost, colliders, isActive) {
  const b = ride.ifraBike
  const want = Math.hypot(tx, tz) > 0.1
  const prevFacing = b.facing
  if (want) {
    const target = Math.atan2(tx, tz)
    const diff = angleDiff(b.facing, target)
    // turning a full circle on a bike takes a moment; a sharp U-turn slows her down
    const rate = 2.6 + Math.min(b.speed, 6) * 0.1
    b.facing += Math.max(-rate * dt, Math.min(rate * dt, diff))
    const top = (boost ? BOOST_SPEED : MAX_SPEED) * throttle * (Math.abs(diff) > 1.6 ? 0.5 : 1)
    b.speed += (top - b.speed) * Math.min(1, dt * (top > b.speed ? 1.6 : 3))
  } else {
    b.speed = Math.max(0, b.speed - dt * 7) // brake to a gentle stop
  }
  const step = b.speed * dt
  pos.x = player.x + Math.sin(b.facing) * step
  pos.z = player.z + Math.cos(b.facing) * step
  resolveCollisions(pos, BIKE_R, colliders, isActive)
  clampToIsland(pos)
  const moved = Math.hypot(pos.x - player.x, pos.z - player.z)
  if (step > 1e-4 && moved < step * 0.6) b.speed *= 0.85 // bumping into something
  player.x = pos.x; player.z = pos.z
  player.facing = b.facing
  player.speed = b.speed
  const turnRate = angleDiff(prevFacing, b.facing) / Math.max(dt, 1e-4)
  b.steer += (Math.max(-0.6, Math.min(0.6, turnRate * 0.35)) - b.steer) * Math.min(1, dt * 8)
  b.lean += (Math.max(-0.28, Math.min(0.28, -turnRate * b.speed * 0.03)) - b.lean) * Math.min(1, dt * 6)
  b.x = player.x; b.z = player.z
  b.y = groundHeight(b.x, b.z)
  b.wheel += (b.speed * dt) / 0.34
  b.pedal += b.speed * dt * 1.7
  player.pedal = b.pedal
  player.lean = b.lean
  player.y = b.y
}

// Hamza + bikes, every frame (town only)
export function updateRide(dt, { isUnlocked, busy }) {
  unlocked = isUnlocked
  const ib = ride.ifraBike, hb = ride.hamzaBike
  const showTarget = ride.stage === 'none' ? 0 : 1
  for (const b of [ib, hb]) b.show += (showTarget - b.show) * Math.min(1, dt * 6)
  if (ride.stage === 'ending') ride.hearts = Math.min(1, ride.hearts + dt * 0.25)
  else ride.hearts = Math.max(0, ride.hearts - dt)

  if (ride.stage === 'mounting' && ride.mount) {
    const m = ride.mount
    m.t += dt
    const walk = Math.min(1, m.t / 0.7), hop = Math.max(0, Math.min(1, (m.t - 0.7) / 0.45))
    for (const [who, from, bike] of [[player, m.ifra, ib], [hamza, m.hamza, hb]]) {
      // walk to the left side of the bike, then hop on
      const sx = bike.x + Math.cos(bike.facing) * 0.7, sz = bike.z - Math.sin(bike.facing) * 0.7
      const e = walk * walk * (3 - 2 * walk)
      const x = from.fx + (sx - from.fx) * e, z = from.fz + (sz - from.fz) * e
      who.x = x + (bike.x - sx) * hop
      who.z = z + (bike.z - sz) * hop
      who.speed = walk < 1 ? 4.2 : 0
      who.facing = walk < 1 ? Math.atan2(sx - from.fx, sz - from.fz) : angleLerp(who.facing, bike.facing, Math.min(1, dt * 10))
      who.hopY = Math.sin(hop * Math.PI) * 0.45 + hop * SEAT_Y
    }
    if (m.t > 1.2) {
      ride.mount = null
      ride.stage = 'riding'
      player.riding = true
      player.facing = ib.facing
      player.hopY = 0
      hamza.riding = true
      hamza.hopY = 0
      ride.hamzaOnBike = true
      ride.trail.length = 0
    }
    return
  }

  if (!ride.hamzaOnBike) return

  // --- Hamza rides beside her (or a little ahead), keeping a friendly distance ---
  const last = ride.trail[ride.trail.length - 1]
  if (!last || Math.hypot(player.x - last.x, player.z - last.z) > 0.6) {
    ride.trail.push({ x: player.x, z: player.z })
    if (ride.trail.length > 120) ride.trail.shift()
  }
  const f = player.facing
  const ahead = player.speed > 1 ? 0.6 : -0.2
  let tx = player.x + Math.cos(f) * 1.75 * ride.side + Math.sin(f) * ahead
  let tz = player.z - Math.sin(f) * 1.75 * ride.side + Math.cos(f) * ahead
  // if his side is blocked (a wall, a tree, the lake), switch sides
  pos.x = tx; pos.z = tz
  resolveCollisions(pos, BIKE_R, COLLIDERS_TOWN, active)
  if (Math.hypot(pos.x - tx, pos.z - tz) > 0.3) {
    const ox = player.x - Math.cos(f) * 1.75 * ride.side + Math.sin(f) * ahead
    const oz = player.z + Math.sin(f) * 1.75 * ride.side + Math.cos(f) * ahead
    pos.x = ox; pos.z = oz
    resolveCollisions(pos, BIKE_R, COLLIDERS_TOWN, active)
    if (Math.hypot(pos.x - ox, pos.z - oz) < 0.3) { ride.side = -ride.side; tx = ox; tz = oz }
  }
  const toP = Math.hypot(player.x - hb.x, player.z - hb.z)
  // far behind (around a corner)? follow her own path instead of cutting through things
  if (toP > 4.5) {
    while (ride.trail.length > 1 && Math.hypot(ride.trail[0].x - hb.x, ride.trail[0].z - hb.z) < 1) ride.trail.shift()
    if (ride.trail.length) { tx = ride.trail[0].x; tz = ride.trail[0].z }
  }
  if (toP > 16 || ride.stuckT > 1.5) snapHamzaBeside()

  const dx = tx - hb.x, dz = tz - hb.z
  const d = Math.hypot(dx, dz)
  const prevFacing = hb.facing
  let sp = 0
  if (d > 0.15 && !busy) {
    sp = Math.min(BOOST_SPEED + 1.5, Math.max(player.speed * 0.9, d * 2.6))
    const heading = Math.atan2(dx, dz)
    // a bike can't move sideways: turn first if the target is behind him
    const turn = angleDiff(hb.facing, heading)
    hb.facing += Math.max(-4 * dt, Math.min(4 * dt, turn))
    if (Math.abs(turn) > 1.4) sp *= 0.4
    const step = Math.min(d, sp * dt)
    pos.x = hb.x + Math.sin(hb.facing) * step
    pos.z = hb.z + Math.cos(hb.facing) * step
    resolveCollisions(pos, BIKE_R, COLLIDERS_TOWN, active)
    clampToIsland(pos)
    // never ride into Ifra
    const px = pos.x - player.x, pz = pos.z - player.z, pd = Math.hypot(px, pz)
    if (pd < 1.2 && pd > 1e-4) { pos.x = player.x + (px / pd) * 1.2; pos.z = player.z + (pz / pd) * 1.2 }
    const moved = Math.hypot(pos.x - hb.x, pos.z - hb.z)
    ride.stuckT = moved < step * 0.3 && step > 0.02 ? ride.stuckT + dt : Math.max(0, ride.stuckT - dt * 2)
    sp = moved / Math.max(dt, 1e-4)
    hb.x = pos.x; hb.z = pos.z
  } else {
    hb.facing = angleLerp(hb.facing, player.facing, Math.min(1, dt * 3))
    ride.stuckT = 0
  }
  hb.speed = sp
  const turnRate = angleDiff(prevFacing, hb.facing) / Math.max(dt, 1e-4)
  hb.steer += (Math.max(-0.6, Math.min(0.6, turnRate * 0.35)) - hb.steer) * Math.min(1, dt * 8)
  hb.lean += (Math.max(-0.28, Math.min(0.28, -turnRate * sp * 0.03)) - hb.lean) * Math.min(1, dt * 6)
  hb.y = groundHeight(hb.x, hb.z)
  hb.wheel += (sp * dt) / 0.34
  hb.pedal += sp * dt * 1.7
  hamza.x = hb.x; hamza.z = hb.z; hamza.facing = hb.facing; hamza.speed = sp
  hamza.pedal = hb.pedal; hamza.lean = hb.lean
}

// Which stop is she at right now (for "Stop for a photo")? Returns the stop or null.
export function stopAt(x, z) {
  return RIDE_STOPS.find((s) => Math.hypot(x - s.x, z - s.z) < s.r) || null
}
