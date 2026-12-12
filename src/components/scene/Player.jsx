import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import Character from './Character'
import { useGame, isBusy } from '../../store/useGame'
import { player, cam } from '../../game/playerState'
import { input, moveVector } from '../../game/input'
import { resolveCollisions } from '../../game/collision'
import {
  SCENE_COLLIDERS, SCENE_INTERACTABLES,
  HEART_SPOTS, KEY_SPOTS, clampToIsland, BUNNY_INTERACT, HAMZA_INTERACT, RIDE_PHOTO_INTERACT, regionAt, groundHeight,
} from '../../game/layout'
import { ride, rideStep, stopAt, SEAT_Y } from '../../game/rideState'
import { bunny } from '../../game/bunnyState'
import { hamza } from '../../game/hamzaState'
import { CAFE, SHOPPING_DAY } from '../../config/gameConfig'
import { audio } from '../../audio/sound'

const WALK = 4.2, RUN = 7.6, GRAVITY = -20, JUMP = 7, RADIUS = 0.38
const vel = { x: 0, z: 0 }
const pos = { x: 0, z: 0 }

function angleLerp(a, b, k) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI
  if (d < -Math.PI) d += Math.PI * 2
  return a + d * k
}

export default function Player() {
  const group = useRef()
  const lastStep = useRef(0)
  const look = useGame((s) => s.look)
  const held = useGame((s) => s.heldDrink)
  const drinkColor = held ? CAFE.menu.find((d) => d.id === held)?.color : null
  const flavour = useGame((s) => s.shopDay === 'eating' && s.flavour)
  const iceEaten = useGame((s) => s.iceEaten)
  const iceCream = flavour ? { color: SHOPPING_DAY.flavours.find((f) => f.id === flavour)?.color, k: iceEaten } : null

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const s = useGame.getState()
    const busy = isBusy(s)
    const town = s.scene === 'town'
    const colliders = SCENE_COLLIDERS[s.scene] || SCENE_COLLIDERS.town
    const active = (cond) => (cond === 'locked' ? !s.unlocked : true)

    // sitting on the ice cream bench: stay put (and out of the bench's collider)
    if (player.sitting) {
      vel.x = vel.z = 0
      player.speed = 0
      if (group.current) {
        group.current.position.set(player.x, 0.06, player.z)
        group.current.rotation.y = player.facing
      }
      input.interactQueued && s.dialog && s.advanceDialog()
      input.interactQueued = false
      input.jumpQueued = false
      return
    }

    // --- on the bicycle (or hopping on) ---
    const biking = town && (player.riding || ride.stage === 'mounting')
    if (biking) {
      player.grounded = true; player.vy = 0
      vel.x = vel.z = 0
      if (player.riding) {
        let mx = 0, mz = 0, thr = 0, boost = false
        if (!busy) {
          const mv = moveVector()
          const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw)
          const rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw)
          mx = fx * mv.y + rx * mv.x
          mz = fz * mv.y + rz * mv.x
          thr = Math.min(1, Math.hypot(mv.x, mv.y))
          boost = !!mv.run
        }
        rideStep(dt, mx, mz, thr, boost, colliders, active)
        if (group.current) {
          // sit back on the saddle
          group.current.position.set(player.x - Math.sin(player.facing) * 0.15, ride.ifraBike.y + SEAT_Y, player.z - Math.cos(player.facing) * 0.15)
          group.current.rotation.set(0, player.facing, ride.ifraBike.lean)
        }
      } else if (group.current) {
        player.y = groundHeight(player.x, player.z)
        group.current.position.set(player.x, player.y + (player.hopY || 0), player.z)
        group.current.rotation.set(0, player.facing, 0)
      }
      input.jumpQueued = false
      if (player.actionT > 0) player.actionT -= dt
      if (s.phase !== 'playing') { input.interactQueued = false; return }
      const at = player.riding && stopAt(player.x, player.z)
      const can = at && at.id !== 'viewpoint' && player.speed < 4
      if (!s.paused) s.setNearby(can ? RIDE_PHOTO_INTERACT.id : null)
      if (input.interactQueued) {
        input.interactQueued = false
        if (s.paused || s.panel) { /* menus open */ } else if (s.dialog) s.advanceDialog()
        else if (!busy && can) s.photoStop()
      }
      if (!busy) {
        HEART_SPOTS.forEach((h, i) => { if (!s.hearts[i] && Math.hypot(player.x - h.x, player.z - h.z) < 1.4) s.collect('heart', i) })
        KEY_SPOTS.forEach((k, i) => { if (!s.keys[i] && Math.hypot(player.x - k.x, player.z - k.z) < 1.4) s.collect('key', i) })
        s.setLocation(regionAt(player.x, player.z))
      }
      return
    }
    if (group.current && group.current.rotation.z !== 0) group.current.rotation.z = 0

    // --- movement ---
    let tx = 0, tz = 0
    if (!busy) {
      const mv = moveVector()
      const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw)
      const rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw)
      const sp = mv.run ? RUN : WALK
      tx = (fx * mv.y + rx * mv.x) * sp
      tz = (fz * mv.y + rz * mv.x) * sp
    }
    const accel = Math.min(1, dt * (busy ? 14 : 9))
    vel.x += (tx - vel.x) * accel
    vel.z += (tz - vel.z) * accel
    pos.x = player.x + vel.x * dt
    pos.z = player.z + vel.z * dt
    resolveCollisions(pos, RADIUS, colliders, active)
    if (town) clampToIsland(pos)
    const evx = (pos.x - player.x) / Math.max(dt, 1e-4)
    const evz = (pos.z - player.z) / Math.max(dt, 1e-4)
    player.x = pos.x
    player.z = pos.z
    player.speed = Math.min(Math.hypot(evx, evz), RUN + 1)
    if (Math.hypot(tx, tz) > 0.3) player.facing = angleLerp(player.facing, Math.atan2(tx, tz), Math.min(1, dt * 12))

    // --- jumping ---
    if (input.jumpQueued && !busy && player.grounded) {
      player.vy = JUMP
      player.grounded = false
      audio.play('jump')
    }
    input.jumpQueued = false
    const ground = town ? groundHeight(player.x, player.z) : 0
    if (player.grounded) {
      if (player.y - ground > 0.12) player.grounded = false
      else player.y = ground
    }
    if (!player.grounded) {
      player.vy += GRAVITY * dt
      player.y += player.vy * dt
      if (player.y <= ground) {
        player.y = ground; player.vy = 0; player.grounded = true
        audio.play('step', { volume: 0.6 })
      }
    }
    if (player.actionT > 0) player.actionT -= dt

    // footsteps
    if (player.grounded && player.speed > 1) {
      const stepIdx = Math.floor((player.walkPhase || 0) / Math.PI)
      if (stepIdx !== lastStep.current) { lastStep.current = stepIdx; audio.step() }
    }

    if (group.current) {
      group.current.position.set(player.x, player.y, player.z)
      group.current.rotation.y = player.facing
    }

    if (s.phase !== 'playing') { input.interactQueued = false; return }

    // --- interactables ---
    const list = SCENE_INTERACTABLES[s.scene] || SCENE_INTERACTABLES.town
    let nearest = null, best = Infinity
    for (const it of list) {
      if (it.kind === 'door' && !s.unlocked) continue
      if (it.kind === 'gift' && s.giftStage !== 'closed') continue
      const d = Math.hypot(player.x - it.x, player.z - it.z)
      if (d < it.r && d < best) { best = d; nearest = it }
    }
    if (town && s.bunnyMet && bunny.mode === 'following') {
      const d = Math.hypot(player.x - bunny.x, player.z - bunny.z)
      if (d < BUNNY_INTERACT.r && d < best) { best = d; nearest = { ...BUNNY_INTERACT, x: bunny.x, z: bunny.z } }
    }
    if (town && (hamza.mode === 'waiting' || hamza.mode === 'following')) {
      const d = Math.hypot(player.x - hamza.x, player.z - hamza.z)
      // while he follows her, he only answers when she turns to talk to him (not every time he's behind her)
      if (d < HAMZA_INTERACT.r && d < best + (hamza.mode === 'following' ? -0.3 : 0.4)) { best = d; nearest = { ...HAMZA_INTERACT, x: hamza.x, z: hamza.z } }
    }
    if (!s.paused) s.setNearby(nearest ? nearest.id : null)

    if (input.interactQueued) {
      input.interactQueued = false
      if (s.paused || s.panel) {
        // ignored while menus are open
      } else if (s.dialog) s.advanceDialog()
      else if (s.reveal) s.closeReveal()
      else if (!busy && nearest) {
        player.facing = Math.atan2(nearest.x - player.x, nearest.z - player.z)
        s.interact(nearest)
      }
    }

    if (busy) return
    // --- collectibles + location ---
    if (town) {
      HEART_SPOTS.forEach((h, i) => {
        if (!s.hearts[i] && Math.hypot(player.x - h.x, player.z - h.z) < 1.2) s.collect('heart', i)
      })
      KEY_SPOTS.forEach((k, i) => {
        if (!s.keys[i] && Math.hypot(player.x - k.x, player.z - k.z) < 1.2) s.collect('key', i)
      })
      s.setLocation(regionAt(player.x, player.z))
    }
  })

  return (
    <group ref={group}>
      <group scale={0.9}>
        <Character look={look} anim={player} drinkColor={drinkColor} iceCream={iceCream} />
      </group>
    </group>
  )
}
