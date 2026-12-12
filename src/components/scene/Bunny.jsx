import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGame, isBusy } from '../../store/useGame'
import { bunny, updateBunny } from '../../game/bunnyState'
import { BUNNY_HOME } from '../../game/layout'
import { useHeartGeometry } from './Collectibles'
import { useTextTexture } from './Props'

const FUR = '#fffdfb'
const PINK = '#ffb3cf'

function Fur({ color = FUR }) {
  return <meshStandardMaterial color={color} roughness={0.95} emissive="#fff4f8" emissiveIntensity={0.12} />
}

function Ear({ side, earRef }) {
  return (
    <group ref={earRef} position={[side * 0.06, 0.1, -0.03]}>
      <mesh position={[0, 0.1, 0]} scale={[1, 1, 0.62]} castShadow>
        <capsuleGeometry args={[0.04, 0.12, 6, 12]} />
        <Fur />
      </mesh>
      <mesh position={[0, 0.1, 0.019]} scale={[0.55, 0.82, 0.3]}>
        <capsuleGeometry args={[0.04, 0.12, 6, 12]} />
        <meshStandardMaterial color="#ffc6da" roughness={0.9} />
      </mesh>
    </group>
  )
}

function Eye({ side }) {
  return (
    <group position={[side * 0.068, 0.018, 0.118]}>
      <mesh scale={[1, 1.12, 0.7]}>
        <sphereGeometry args={[0.036, 16, 12]} />
        <meshStandardMaterial color="#2b1d2e" roughness={0.15} />
      </mesh>
      <mesh position={[side * -0.008 + 0.01, 0.014, 0.024]}>
        <sphereGeometry args={[0.012, 8, 6]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[-0.008, -0.012, 0.026]}>
        <sphereGeometry args={[0.006, 6, 6]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  )
}

function Bow() {
  const mat = <meshStandardMaterial color="#ff9cc2" roughness={0.5} emissive="#ff7eb3" emissiveIntensity={0.15} />
  return (
    <group position={[0, 0.315, 0.125]} rotation={[0.25, 0, 0]} scale={1.35}>
      {/* collar ribbon */}
      <mesh rotation={[Math.PI / 2 - 0.25, 0, 0]} position={[0, 0, -0.1]}>
        <torusGeometry args={[0.115, 0.014, 6, 24]} />
        {mat}
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.042, 0.004, 0.012]} rotation={[0, 0, s * 0.35]} scale={[1, 0.7, 0.5]}>
          <torusGeometry args={[0.032, 0.014, 6, 14]} />
          {mat}
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={'t' + s} position={[s * 0.02, -0.04, 0.012]} rotation={[0, 0, s * 0.3]}>
          <boxGeometry args={[0.02, 0.05, 0.008]} />
          {mat}
        </mesh>
      ))}
      <mesh position={[0, 0, 0.016]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        {mat}
      </mesh>
    </group>
  )
}

function Carrot({ carrotRef }) {
  return (
    <group ref={carrotRef} position={[0, 0.36, 0.34]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
      <mesh>
        <coneGeometry args={[0.035, 0.17, 10]} />
        <meshStandardMaterial color="#ff9a3c" roughness={0.7} />
      </mesh>
      {[-0.3, 0, 0.3].map((r) => (
        <mesh key={r} position={[0, -0.1, 0]} rotation={[0, 0, r]}>
          <coneGeometry args={[0.012, 0.07, 5]} />
          <meshStandardMaterial color="#7cc98f" />
        </mesh>
      ))}
    </group>
  )
}

// Little hearts that float up when she pets the bunny
function PetHearts({ heartsRef }) {
  const geo = useHeartGeometry(0.15)
  return (
    <group ref={heartsRef} visible={false}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} geometry={geo} scale={0.09}>
          <meshStandardMaterial color="#ff6fa3" emissive="#ff3d86" emissiveIntensity={0.7} />
        </mesh>
      ))}
    </group>
  )
}

// Flowers the bunny sits beside while it waits for her
function DoorFlowers() {
  const flowers = useMemo(() => [
    [0.55, 0.15, '#ff9cc2'], [0.75, -0.25, '#ffd36b'], [0.45, -0.5, '#c8b6f2'], [0.95, 0.2, '#ffffff'],
    [0.8, 0.55, '#ff7eb3'], [1.1, -0.1, '#9fd8ff'], [0.3, 0.6, '#ffb98a'],
  ], [])
  return (
    <group position={[BUNNY_HOME.x, 0, BUNNY_HOME.z]}>
      {flowers.map(([x, z, c], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.012, 0.016, 0.34, 4]} /><meshStandardMaterial color="#7cc98f" /></mesh>
          <mesh position={[0, 0.36, 0]}><dodecahedronGeometry args={[0.08, 0]} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>
          <mesh position={[0, 0.37, 0]}><sphereGeometry args={[0.03, 6, 6]} /><meshStandardMaterial color="#ffe27a" /></mesh>
        </group>
      ))}
      <mesh position={[0.75, 0.12, 0.05]} scale={[1.2, 0.5, 1]}><icosahedronGeometry args={[0.32, 1]} /><meshStandardMaterial color="#a7dcb5" flatShading /></mesh>
    </group>
  )
}

export default function Bunny() {
  const root = useRef(), body = useRef(), head = useRef(), earL = useRef(), earR = useRef()
  const nose = useRef(), tail = useRef(), carrot = useRef(), hearts = useRef(), marker = useRef(), excl = useRef(), eyes = useRef()
  const blinkT = useRef(2)
  const tex = useTextTexture('E', { w: 128, h: 128, size: 76, bg: '#ffffff', border: '#8f74d6', color: '#8f74d6' })
  const exTex = useTextTexture('!', { w: 128, h: 128, size: 90, bg: '#fff6c4', border: '#ff9cc2', color: '#e5739d' })

  useFrame(({ clock }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const s = useGame.getState()
    const t = clock.elapsedTime
    const met = updateBunny(dt, { unlocked: s.unlocked, busy: isBusy(s), scene: s.scene, phase: s.phase })
    if (met) s.meetBunny()
    if (!root.current) return

    root.current.position.set(bunny.x, bunny.y, bunny.z)
    root.current.rotation.y = bunny.facing

    // --- body: hop, squash & stretch, sit, actions ---
    let y = bunny.hopH, rotY = 0, squash = 1
    const k = bunny.action ? 1 - bunny.actionT / (bunny.action === 'happy' ? 1.1 : bunny.action === 'eat' ? 2.6 : 1.4) : 0
    if (bunny.action === 'happy') {
      // a big happy hop with a little spin
      y = Math.sin(Math.min(k * 1.6, 1) * Math.PI) * 0.45
      rotY = Math.min(k * 1.6, 1) * Math.PI * 2
    } else if (bunny.action === 'notice') {
      // excited little bounces on the spot
      y = Math.abs(Math.sin(k * Math.PI * 4)) * 0.18
    }
    if (bunny.speed > 0.3) squash = 1 + Math.sin(bunny.hop * 2) * 0.08
    else if (bunny.sitting) squash = 0.92 + Math.sin(t * 1.6) * 0.015 // slow sleepy breathing
    else squash = 1 + Math.sin(t * 2.2) * 0.02
    body.current.position.y = y
    body.current.rotation.y = rotY
    body.current.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash))
    body.current.rotation.x = bunny.speed > 0.3 ? -Math.cos(bunny.hop) * 0.18 : 0

    // --- head: look up at her, nibble while eating ---
    const eating = bunny.action === 'eat'
    head.current.rotation.x = eating ? 0.35 + Math.sin(t * 22) * 0.06 : bunny.mode === 'waiting' ? -0.1 + Math.sin(t * 0.8) * 0.05 : -0.18
    head.current.rotation.z = bunny.sitting ? Math.sin(t * 0.7) * 0.08 : 0

    // --- ears: perk up when excited, relax when sitting, flick now and then ---
    const excited = bunny.action === 'notice' || bunny.action === 'happy' || bunny.mode === 'noticed'
    const base = excited ? 0.05 : bunny.sitting ? -0.55 : -0.25
    const wig = excited ? Math.sin(t * 18) * 0.15 : 0
    earL.current.rotation.set(base + wig - bunny.earL * 0.5, 0, 0.18 + bunny.earL * 0.35)
    earR.current.rotation.set(base - wig - bunny.earR * 0.5, 0, -0.18 - bunny.earR * 0.35)

    // nose wiggles in little bursts, tail twitches
    const sniff = Math.sin(t * 0.9) > 0.2 || eating
    nose.current.scale.set(1, sniff ? 1 + Math.sin(t * 26) * 0.2 : 1, 1)
    tail.current.rotation.y = Math.sin(t * (bunny.speed > 0.3 ? 14 : 3)) * 0.25

    // blink
    blinkT.current -= dt
    const blinking = blinkT.current < 0.12
    if (blinkT.current < 0) blinkT.current = 2 + Math.random() * 3
    eyes.current.scale.y = blinking ? 0.1 : 1

    // carrot shrinks as it's eaten
    carrot.current.visible = eating
    if (eating) carrot.current.scale.setScalar(Math.max(0.05, 1 - k * 1.05))

    // hearts after a pat
    hearts.current.visible = bunny.action === 'happy'
    if (bunny.action === 'happy') {
      hearts.current.children.forEach((h, i) => {
        const a = (i / 5) * Math.PI * 2 + k * 2
        h.position.set(Math.cos(a) * (0.2 + k * 0.4), 0.5 + k * 0.9 + (i % 2) * 0.1, Math.sin(a) * (0.2 + k * 0.4))
        h.rotation.y = t * 3
        h.scale.setScalar(0.09 * Math.sin(Math.min(k, 1) * Math.PI))
      })
    }

    // "!" when it first spots her, "E" when she's close enough to play
    excl.current.visible = bunny.action === 'notice'
    excl.current.position.y = 0.95 + Math.sin(t * 10) * 0.04
    const showE = s.nearby === 'bunny' && !s.dialog && !s.panel && s.phase === 'playing'
    marker.current.visible = showE
    marker.current.position.y = 1.0 + Math.sin(t * 4) * 0.08
  })

  return (
    <group>
      <DoorFlowers />
      <group ref={root} position={[BUNNY_HOME.x, 0, BUNNY_HOME.z]}>
        {/* soft contact shadow */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <circleGeometry args={[0.24, 20]} />
          <meshBasicMaterial color="#6a4b7a" transparent opacity={0.18} depthWrite={false} />
        </mesh>
        <group ref={body}>
          {/* body */}
          <mesh position={[0, 0.2, -0.03]} scale={[1, 0.9, 1.15]} castShadow>
            <sphereGeometry args={[0.2, 24, 18]} />
            <Fur />
          </mesh>
          {/* fluffy chest */}
          <mesh position={[0, 0.22, 0.11]} castShadow>
            <sphereGeometry args={[0.13, 18, 14]} />
            <Fur color="#ffffff" />
          </mesh>
          {/* back feet */}
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 0.115, 0.05, -0.02]} scale={[0.75, 0.5, 1.6]} castShadow>
              <sphereGeometry args={[0.07, 12, 10]} />
              <Fur />
            </mesh>
          ))}
          {/* front paws */}
          {[-1, 1].map((sd) => (
            <mesh key={'p' + sd} position={[sd * 0.06, 0.04, 0.15]} scale={[1, 0.8, 1.2]}>
              <sphereGeometry args={[0.04, 10, 8]} />
              <Fur />
            </mesh>
          ))}
          {/* pom-pom tail */}
          <mesh ref={tail} position={[0, 0.2, -0.25]}>
            <icosahedronGeometry args={[0.07, 2]} />
            <Fur color="#ffffff" />
          </mesh>
          <Bow />
          {/* head */}
          <group ref={head} position={[0, 0.42, 0.1]}>
            <mesh scale={[1.06, 0.95, 1]} castShadow>
              <sphereGeometry args={[0.15, 24, 18]} />
              <Fur />
            </mesh>
            {/* chubby cheeks */}
            {[-1, 1].map((sd) => (
              <mesh key={sd} position={[sd * 0.065, -0.05, 0.085]}>
                <sphereGeometry args={[0.065, 14, 10]} />
                <Fur color="#ffffff" />
              </mesh>
            ))}
            <group ref={eyes}>
              <Eye side={-1} />
              <Eye side={1} />
            </group>
            {/* blush */}
            {[-1, 1].map((sd) => (
              <mesh key={'b' + sd} position={[sd * 0.1, -0.035, 0.112]} rotation={[0, sd * 0.6, 0]}>
                <circleGeometry args={[0.022, 12]} />
                <meshBasicMaterial color="#ffb3cf" transparent opacity={0.75} />
              </mesh>
            ))}
            <mesh ref={nose} position={[0, -0.022, 0.148]} scale={[1.2, 1, 0.8]}>
              <sphereGeometry args={[0.02, 10, 8]} />
              <meshStandardMaterial color={PINK} roughness={0.4} />
            </mesh>
            <Ear side={-1} earRef={earL} />
            <Ear side={1} earRef={earR} />
          </group>
          <Carrot carrotRef={carrot} />
        </group>
        <PetHearts heartsRef={hearts} />
        <sprite ref={excl} scale={[0.32, 0.32, 0.32]} position={[0, 0.95, 0]} visible={false}>
          <spriteMaterial map={exTex} transparent depthTest={false} />
        </sprite>
        <sprite ref={marker} scale={[0.4, 0.4, 0.4]} position={[0, 1, 0]} visible={false}>
          <spriteMaterial map={tex} transparent depthTest={false} />
        </sprite>
      </group>
    </group>
  )
}
