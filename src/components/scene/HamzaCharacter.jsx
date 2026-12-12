import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Hamza: a cute chibi male avatar built to the same proportions and detail as Ifra's.
// `anim` is a mutable object read every frame:
//   { speed, walkPhase, sitting, action, actionT, bags: [color], mood (0-4), iceCream: color|null, eatK, giving }
// mood: 0 happy, 1 adjusting bags, 2 struggling, 3 exhausted, 4 wobbly (almost dropping everything)

const LOOK = {
  skin: '#e9b896',
  hair: '#231815',
  eyes: '#3d2a1e',
  jacket: '#8fb8e8',
  jacketDark: '#6f98cc',
  tee: '#fffaf3',
  pants: '#efe3cf',
  shoes: '#ffffff',
  sole: '#c8b6f2',
}

const Std = ({ color, rough = 0.75, metal = 0, emissive, ei = 0 }) => (
  <meshStandardMaterial color={color} roughness={rough} metalness={metal} emissive={emissive || '#000'} emissiveIntensity={ei} />
)

// short textured quiff with a soft fade at the sides
function Hair() {
  const c = LOOK.hair
  const hl = '#3a2a22'
  return (
    <group>
      <mesh castShadow position={[0, 0.34, -0.05]} scale={[1.05, 0.98, 1.02]}>
        <sphereGeometry args={[0.35, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshStandardMaterial color={c} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.27, -0.1]} scale={[1.04, 0.86, 1.02]}>
        <sphereGeometry args={[0.35, 24, 18, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.4]} />
        <meshStandardMaterial color={c} roughness={0.55} />
      </mesh>
      {/* swept-up quiff */}
      {[[-0.12, 0.63, 0.17, 0.4], [0, 0.66, 0.2, 0.1], [0.12, 0.64, 0.16, -0.25], [0.05, 0.69, 0.08, 0]].map(([x, y, z, rz], i) => (
        <mesh key={i} castShadow position={[x, y, z]} rotation={[-0.5, 0, rz]} scale={[1.25, 0.62, 0.95]}>
          <sphereGeometry args={[0.12, 16, 12]} />
          <meshStandardMaterial color={i % 2 ? hl : c} roughness={0.45} />
        </mesh>
      ))}
      {/* sideburns */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.318, 0.26, 0.06]} scale={[0.4, 1, 0.7]}>
          <sphereGeometry args={[0.07, 10, 8]} />
          <meshStandardMaterial color={c} roughness={0.6} />
        </mesh>
      ))}
    </group>
  )
}

function Eyes() {
  return [-1, 1].map((s) => (
    <group key={s} position={[s * 0.12, 0, 0.292]} rotation={[0, s * 0.18, 0]}>
      <mesh scale={[1, 1.05, 0.45]}>
        <sphereGeometry args={[0.056, 18, 14]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.004, 0.021]} scale={[1, 1.08, 0.42]}>
        <sphereGeometry args={[0.042, 18, 14]} />
        <meshStandardMaterial color={LOOK.eyes} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.004, 0.034]} scale={[1, 1.08, 0.4]}>
        <sphereGeometry args={[0.022, 12, 10]} />
        <meshStandardMaterial color="#120c10" roughness={0.1} />
      </mesh>
      <mesh position={[-0.015, 0.02, 0.044]}>
        <sphereGeometry args={[0.013, 8, 6]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.013, -0.018, 0.043]}>
        <sphereGeometry args={[0.006, 6, 5]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  ))
}

// A paper shopping bag hanging from a hand
export function ShoppingBag({ color = '#f07aa8', glow = false }) {
  return (
    <group>
      {/* handles (from the hand down to the bag) */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, -0.05, s * 0.025]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.055, 0.008, 6, 14, Math.PI]} />
          <Std color="#fffaf3" />
        </mesh>
      ))}
      <mesh castShadow position={[0, -0.2, 0]}>
        <boxGeometry args={[0.1, 0.22, 0.2]} />
        <Std color={color} rough={0.6} emissive={glow ? '#ffd27a' : undefined} ei={glow ? 0.45 : 0} />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[0.104, 0.03, 0.204]} />
        <Std color="#fffaf3" />
      </mesh>
      <mesh position={[0.053, -0.21, 0]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.04, 14]} />
        <Std color="#fffaf3" />
      </mesh>
      {glow && (
        <mesh position={[0, -0.04, 0]}>
          <sphereGeometry args={[0.045, 10, 8]} />
          <meshStandardMaterial color="#fff3c4" emissive="#ffd27a" emissiveIntensity={1.2} />
        </mesh>
      )}
    </group>
  )
}

export function IceCream({ color = '#ffb3cf', k = 0 }) {
  // k: 0 = full scoop, 1 = eaten
  const s = Math.max(0.05, 1 - k)
  return (
    <group>
      <mesh rotation={[Math.PI, 0, 0]} position={[0, -0.02, 0]}>
        <coneGeometry args={[0.055, 0.16, 12]} />
        <Std color="#e2b07a" rough={0.9} />
      </mesh>
      <mesh position={[0, 0.07, 0]} scale={[s, s, s]}>
        <sphereGeometry args={[0.07, 14, 12]} />
        <Std color={color} rough={0.5} />
      </mesh>
      {k < 0.5 && (
        <mesh position={[0.01, 0.13, 0.01]}>
          <sphereGeometry args={[0.018, 8, 6]} />
          <Std color="#ff4f8f" rough={0.3} />
        </mesh>
      )}
    </group>
  )
}

const MAX_PER_HAND = 3

export default function HamzaCharacter({ anim }) {
  const root = useRef(), torso = useRef(), head = useRef(), eyes = useRef()
  const legL = useRef(), legR = useRef(), armL = useRef(), armR = useRef()
  const bagsL = useRef(), bagsR = useRef(), sweat = useRef()
  const mouthSmile = useRef(), mouthOpen = useRef(), mouthFlat = useRef(), browL = useRef(), browR = useRef()
  const cone = useRef(), giftBag = useRef()
  const blink = useRef({ next: 2.5, t: 0 })
  const bagColors = useMemo(() => Array.from({ length: 6 }), [])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const a = anim
    const spd = a.speed || 0
    const riding = !!a.riding
    const moving = spd > 0.2 && !a.sitting && !riding
    const mood = a.mood || 0
    if (moving) a.walkPhase = (a.walkPhase || 0) + dt * (4 + spd * 1.5)
    const ph = a.walkPhase || 0
    const amp = moving ? Math.min(spd / 4.5, 1.3) * 0.6 : 0
    const sw = Math.sin(ph) * amp
    const act = a.actionT > 0 ? a.action : null
    const lerp = (ref, axis, v, k = 10) => { if (ref.current) ref.current.rotation[axis] = THREE.MathUtils.lerp(ref.current.rotation[axis], v, Math.min(1, dt * k)) }
    const nBags = a.bags?.length || 0
    // first bag goes in the left hand, so the right one is free to wave
    const nR = Math.min(MAX_PER_HAND, Math.floor(nBags / 2)), nL = Math.min(MAX_PER_HAND, nBags - nR)

    // --- arms: carrying bags pulls them down and out; more bags = stiffer swing ---
    const load = Math.min(nBags, 6) / 6
    let lx = sw, rx = -sw
    let alx = -sw * (0.9 - load * 0.7), arx = sw * (0.9 - load * 0.7)
    let alz = 0.12 + (nL ? 0.12 + load * 0.18 : 0), arz = -0.12 - (nR ? 0.12 + load * 0.18 : 0)
    if (act === 'adjust') { const k = Math.sin((1 - a.actionT / 1.1) * Math.PI * 2); alz += 0.5 * Math.max(0, k); arz -= 0.5 * Math.max(0, -k); alx = arx = -0.3 }
    if (act === 'cheer') { alz = 2.5 + Math.sin(t * 16) * 0.2; arz = -2.5 - Math.sin(t * 16) * 0.2; alx = arx = 0 }
    if (act === 'wave') { arz = -2.5; arx = Math.sin(t * 14) * 0.3 }
    if (act === 'laugh') { alx = arx = -0.6; alz = 0.5; arz = -0.5 }
    // proudly lifts the bags: "I've got them!"
    if (act === 'hoist') { const k = Math.sin((1 - a.actionT / 1.2) * Math.PI); alz = 0.35 + k * 0.9; arz = -0.35 - k * 0.9; alx = arx = -0.2 }
    if (a.giving) { arx = -1.35; arz = -0.15 }
    if (a.iceCream) {
      // right hand holds the cone, raised to take a bite now and then
      const bite = a.sitting ? Math.max(0, Math.sin(t * 1.6)) : 0
      arx = -1.0 - bite * 0.9; arz = -0.25
    }
    if (a.sitting) {
      lx = rx = -1.45
      if (!a.iceCream) { arx = -0.5; arz = -0.15 }
      alx = -0.5; alz = 0.15
    }
    if (act === 'peace') { arx = -2.5; arz = -0.55; alz = 0.2 }
    if (act === 'heart') { alz = 2.25; arz = -2.25; alx = arx = -0.55 }
    let legK = 10
    if (riding) {
      const p = a.pedal || 0
      if (spd > 0.3) { lx = -1.1 + Math.sin(p) * 0.5; rx = -1.1 - Math.sin(p) * 0.5; legK = 30 } else { lx = -1.3; rx = -0.25 }
      alx = arx = -1.2; alz = 0.3; arz = -0.3
      if (act === 'cheer' || act === 'wave') { alz = 0.3; arz = -2.4; arx = Math.sin(t * 14) * 0.3 }
    }
    lerp(legL, 'x', lx, legK); lerp(legR, 'x', rx, legK)
    lerp(armL, 'x', alx); lerp(armR, 'x', arx)
    lerp(armL, 'z', alz); lerp(armR, 'z', arz)

    // --- body: bob, and the comedy of too many bags ---
    if (root.current) {
      const bob = moving ? Math.abs(Math.sin(ph)) * 0.06 : 0
      const hop = act === 'cheer' || act === 'hoist' ? Math.abs(Math.sin(t * 9)) * 0.1 : 0
      root.current.position.y = riding ? 0 : bob + hop
      let rz = moving ? Math.sin(ph) * (0.04 + (mood >= 2 ? 0.05 : 0)) : 0
      if (mood >= 4 && !a.sitting) rz += Math.sin(t * 3.1) * 0.06 // permanently slightly off balance
      if (act === 'wobble') {
        // almost loses his balance... and recovers
        const k = 1 - a.actionT / 1.6
        rz = Math.sin(k * Math.PI * 3) * 0.32 * (1 - k)
      }
      root.current.rotation.z = THREE.MathUtils.lerp(root.current.rotation.z, rz, Math.min(1, dt * 12))
      const lean = a.sitting ? 0 : riding ? 0.16 : (moving ? Math.min(spd / 30, 0.18) : 0) + (mood >= 3 ? 0.1 : 0)
      root.current.rotation.x = THREE.MathUtils.lerp(root.current.rotation.x, lean, dt * 6)
    }
    if (torso.current) torso.current.scale.y = 1 + Math.sin(t * (mood >= 3 ? 4 : 2.2)) * (mood >= 3 ? 0.025 : 0.015)
    if (head.current) {
      const droop = mood >= 3 && !a.sitting ? 0.22 : 0
      head.current.rotation.x = THREE.MathUtils.lerp(head.current.rotation.x, droop + (act === 'laugh' ? -0.25 + Math.sin(t * 20) * 0.05 : moving ? 0.05 : Math.sin(t * 0.5) * 0.04), Math.min(1, dt * 8))
      head.current.rotation.z = act === 'laugh' ? Math.sin(t * 10) * 0.08 : moving ? 0 : Math.sin(t * 0.7) * 0.05
    }

    // --- face: smile / laugh / tired ---
    const tired = mood >= 3 && !a.sitting && !act
    const laughing = act === 'laugh' || act === 'cheer' || act === 'wobble' || act === 'hoist' || act === 'heart' || act === 'peace'
    if (mouthSmile.current) mouthSmile.current.visible = !tired && !laughing
    if (mouthOpen.current) mouthOpen.current.visible = laughing
    if (mouthFlat.current) mouthFlat.current.visible = tired
    const browY = act === 'wobble' ? 0.03 : tired ? -0.012 : 0
    if (browL.current) { browL.current.position.y = 0.39 + browY; browL.current.rotation.z = tired ? -0.2 : 0.05 }
    if (browR.current) { browR.current.position.y = 0.39 + browY; browR.current.rotation.z = tired ? 0.2 : -0.05 }
    if (sweat.current) {
      sweat.current.visible = mood >= 3 && !a.sitting
      sweat.current.position.y = 0.5 - ((t * 0.5) % 1) * 0.12
    }

    // blink (slower, heavier when exhausted)
    const b = blink.current
    b.t += dt
    if (eyes.current) {
      if (b.t > b.next) {
        eyes.current.scale.y = 0.1
        if (b.t > b.next + (tired ? 0.25 : 0.12)) { b.t = 0; b.next = tired ? 1.2 + Math.random() : 2 + Math.random() * 3 }
      } else eyes.current.scale.y = laughing ? 0.35 : tired ? 0.7 : 1
    }

    // --- bags in each hand (they swing like pendulums) ---
    const place = (group, n, side) => {
      if (!group) return
      group.children.forEach((g, i) => {
        g.visible = i < n && !a.sitting && !a.giving && !riding && a.mode !== 'posing'
        const swing = Math.sin(ph * 1 + i * 0.9) * (moving ? 0.18 : 0.03) + (act === 'wobble' ? Math.sin(t * 12 + i) * 0.25 : 0)
        g.position.set(side * (0.02 + i * 0.05), 0, (i - (n - 1) / 2) * 0.16)
        g.rotation.set(swing, 0, side * (0.05 + i * 0.06))
      })
    }
    place(bagsL.current, nL, 1)
    place(bagsR.current, a.giving || a.iceCream ? 0 : nR, -1)
    // recolour bags to match what was bought
    ;[bagsL.current, bagsR.current].forEach((grp, gi) => grp?.children.forEach((g, i) => {
      const idx = gi === 0 ? i : nL + i
      const col = a.bags?.[idx]
      if (col && bagColors[gi * 3 + i] !== col) {
        bagColors[gi * 3 + i] = col
        g.children[0].children[2].material.color.set(col)
      }
    }))
    if (cone.current) {
      cone.current.visible = !!a.iceCream
      // the scoop gets smaller as he eats it
      const scoop = cone.current.children[0]?.children[1]
      if (scoop) scoop.scale.setScalar(Math.max(0.05, 1 - (a.eatK || 0)))
    }
    if (giftBag.current) giftBag.current.visible = !!a.giving
  })

  return (
    <group ref={root}>
      {/* legs: chinos + white sneakers with lilac soles */}
      {[[legL, 0.11], [legR, -0.11]].map(([ref, x], i) => (
        <group key={i} ref={ref} position={[x, 0.47, 0]}>
          <mesh castShadow position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.078, 0.068, 0.38, 10]} />
            <Std color={LOOK.pants} rough={0.85} />
          </mesh>
          <mesh castShadow position={[0, -0.42, 0.04]} scale={[1.05, 0.72, 1.45]}>
            <sphereGeometry args={[0.088, 12, 10]} />
            <Std color={LOOK.shoes} rough={0.4} />
          </mesh>
          <mesh position={[0, -0.47, 0.045]} scale={[1.1, 0.25, 1.5]}>
            <sphereGeometry args={[0.09, 12, 8]} />
            <Std color={LOOK.sole} rough={0.5} />
          </mesh>
        </group>
      ))}
      <group ref={torso} position={[0, 0.45, 0]}>
        {/* hips / belt */}
        <mesh castShadow position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.2, 0.22, 0.2, 18]} />
          <Std color={LOOK.pants} rough={0.85} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.205, 0.205, 0.035, 18]} />
          <Std color="#7a6390" />
        </mesh>
        {/* tee */}
        <mesh castShadow position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.17, 0.2, 0.38, 18]} />
          <Std color={LOOK.tee} />
        </mesh>
        {/* open bomber jacket */}
        <mesh castShadow position={[0, 0.41, 0]}>
          <cylinderGeometry args={[0.185, 0.222, 0.4, 20, 1, true, 0.5, Math.PI * 2 - 1.0]} />
          <meshStandardMaterial color={LOOK.jacket} roughness={0.7} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.222, 0.025, 6, 24, Math.PI * 2 - 1.0]} />
          <Std color={LOOK.jacketDark} />
        </mesh>
        <mesh position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.15, 0.035, 8, 20]} />
          <Std color={LOOK.jacketDark} />
        </mesh>
        {/* zip lines */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.09, 0.41, 0.19]} rotation={[0, s * 0.45, 0]}>
            <boxGeometry args={[0.012, 0.38, 0.01]} />
            <Std color={LOOK.jacketDark} />
          </mesh>
        ))}
        {/* arms */}
        {[[armL, 0.23, bagsL, 1], [armR, -0.23, bagsR, -1]].map(([ref, x, bagRef, side], i) => (
          <group key={i} ref={ref} position={[x, 0.56, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.095, 12, 10]} />
              <Std color={LOOK.jacket} />
            </mesh>
            <mesh castShadow position={[0, -0.19, 0]}>
              <cylinderGeometry args={[0.066, 0.06, 0.3, 10]} />
              <Std color={LOOK.jacket} rough={0.7} />
            </mesh>
            <mesh position={[0, -0.33, 0]}>
              <cylinderGeometry args={[0.064, 0.064, 0.04, 10]} />
              <Std color={LOOK.jacketDark} />
            </mesh>
            <mesh position={[0, -0.38, 0]}>
              <sphereGeometry args={[0.064, 10, 8]} />
              <Std color={LOOK.skin} />
            </mesh>
            {side === 1 && (
              // watch
              <mesh position={[0, -0.355, 0]} rotation={[0, 0, Math.PI / 2]}>
                <torusGeometry args={[0.063, 0.012, 6, 16]} />
                <meshStandardMaterial color="#d9dde6" metalness={0.8} roughness={0.25} />
              </mesh>
            )}
            {/* bags hang from the hand */}
            <group ref={bagRef} position={[0, -0.42, 0]}>
              {Array.from({ length: MAX_PER_HAND }).map((_, k) => (
                <group key={k} visible={false} scale={1.35}>
                  <ShoppingBag />
                </group>
              ))}
            </group>
            {side === -1 && (
              <>
                <group ref={cone} position={[0, -0.44, 0.05]} rotation={[1.1, 0, 0]} visible={false}>
                  <IceCream color="#efe8e0" k={0} />
                </group>
                <group ref={giftBag} position={[0, -0.42, 0]} visible={false} scale={1.3}>
                  <ShoppingBag color="#ffd36b" glow />
                </group>
              </>
            )}
          </group>
        ))}
        {/* head */}
        <group ref={head} position={[0, 0.64, 0]}>
          <mesh castShadow position={[0, 0.3, 0]} scale={[1, 0.98, 0.98]}>
            <sphereGeometry args={[0.34, 28, 22]} />
            <Std color={LOOK.skin} rough={0.85} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.33, 0.27, 0]} scale={[0.5, 1, 0.8]}>
              <sphereGeometry args={[0.07, 8, 8]} />
              <Std color={LOOK.skin} />
            </mesh>
          ))}
          <group ref={eyes} position={[0, 0.28, 0]}>
            <Eyes />
          </group>
          {/* straight, slightly thick brows */}
          <mesh ref={browL} position={[0.125, 0.39, 0.305]} rotation={[0.2, 0.18, 0.05]}>
            <boxGeometry args={[0.1, 0.022, 0.02]} />
            <Std color="#2a1d18" />
          </mesh>
          <mesh ref={browR} position={[-0.125, 0.39, 0.305]} rotation={[0.2, -0.18, -0.05]}>
            <boxGeometry args={[0.1, 0.022, 0.02]} />
            <Std color="#2a1d18" />
          </mesh>
          {/* light blush */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.2, 0.19, 0.265]} scale={[1.4, 0.7, 0.4]}>
              <sphereGeometry args={[0.045, 10, 8]} />
              <meshBasicMaterial color="#f5a3a3" transparent opacity={0.45} />
            </mesh>
          ))}
          <mesh position={[0, 0.22, 0.338]} scale={[1.1, 0.85, 0.85]}>
            <sphereGeometry args={[0.022, 10, 8]} />
            <Std color="#d9a07e" />
          </mesh>
          {/* mouths */}
          <mesh ref={mouthSmile} position={[0, 0.16, 0.322]} rotation={[0.25, 0, Math.PI]}>
            <torusGeometry args={[0.048, 0.011, 6, 16, Math.PI]} />
            <meshBasicMaterial color="#8a3a4a" />
          </mesh>
          <group ref={mouthOpen} position={[0, 0.155, 0.318]} visible={false}>
            <mesh rotation={[0.25, 0, 0]} scale={[1.2, 0.85, 0.5]}>
              <sphereGeometry args={[0.045, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
              <meshBasicMaterial color="#7a2a3a" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, -0.02, 0.012]} scale={[1, 0.45, 0.5]}>
              <sphereGeometry args={[0.025, 10, 8]} />
              <meshBasicMaterial color="#ff8fa8" />
            </mesh>
          </group>
          <mesh ref={mouthFlat} position={[0, 0.155, 0.325]} rotation={[0.25, 0, 0.12]} visible={false}>
            <boxGeometry args={[0.06, 0.012, 0.01]} />
            <meshBasicMaterial color="#8a3a4a" />
          </mesh>
          {/* sweat drop when the bags win */}
          <mesh ref={sweat} position={[0.27, 0.5, 0.2]} scale={[0.7, 1, 0.7]} visible={false}>
            <sphereGeometry args={[0.035, 10, 8]} />
            <meshStandardMaterial color="#bfe6ff" emissive="#9fd8ff" emissiveIntensity={0.5} transparent opacity={0.9} />
          </mesh>
          <Hair />
        </group>
      </group>
    </group>
  )
}
