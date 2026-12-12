import { useMemo, useRef, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { Mat, Glow } from './Props'
import StaticBatch, { DYN } from './StaticBatch'
import { Butterflies } from './Environment'
import { InteractMarker } from './Collectibles'
import { useGame } from '../../store/useGame'
import { GARDEN_RADIUS, GARDEN_TREE, GARDEN_POND, WISH_SPOTS, rng } from '../../game/layout'
import { WISHING_GARDEN } from '../../config/gameConfig'

const PASTEL = ['#ff9cc2', '#c8b6f2', '#ffd36b', '#9fd8ff', '#b5ead7', '#ffb98a', '#ffffff']

export function useStarGeometry(depth = 0.12) {
  return useMemo(() => {
    const s = new THREE.Shape()
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2
      const r = i % 2 ? 0.22 : 0.5
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r)
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    s.closePath()
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 })
    g.center()
    return g
  }, [depth])
}

// Soft lavender-green lawn
function Lawn() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    g.fillStyle = '#bfe3b4'
    g.fillRect(0, 0, 256, 256)
    const r = rng(17)
    for (let i = 0; i < 1300; i++) {
      g.fillStyle = r() > 0.5 ? 'rgba(168,214,170,0.55)' : 'rgba(226,240,214,0.5)'
      g.beginPath()
      g.arc(r() * 256, r() * 256, 1 + r() * 3, 0, Math.PI * 2)
      g.fill()
    }
    const t = new THREE.CanvasTexture(c)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(6, 6)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
  const stones = useMemo(() => {
    const out = []
    for (let i = 0; i < 9; i++) {
      const k = i / 8
      out.push([Math.sin(k * 3.2) * 0.9, 9.5 - k * 8.2, 0.32 + (i % 3) * 0.05])
    }
    return out
  }, [])
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[GARDEN_RADIUS + 3, 64]} />
        <meshStandardMaterial map={tex} roughness={1} />
      </mesh>
      {/* glowing ring of light around the tree */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[GARDEN_TREE.x, 0.015, GARDEN_TREE.z + 1.4]}>
        <ringGeometry args={[4.6, 4.85, 64]} />
        <meshBasicMaterial color="#fff3c4" transparent opacity={0.55} />
      </mesh>
      {stones.map(([x, z, r], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, z]}>
          <circleGeometry args={[r, 14]} />
          <Mat color={i % 2 ? '#f7d9e6' : '#efe6ff'} />
        </mesh>
      ))}
    </group>
  )
}

// Flowering hedge that wraps the garden
function Hedge() {
  const bushes = useRef(), blooms = useRef()
  const data = useMemo(() => {
    const r = rng(23)
    const b = [], f = []
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2
      const rad = GARDEN_RADIUS + 1 + r() * 0.6
      const s = 1.1 + r() * 0.5
      b.push([Math.cos(a) * rad, s * 0.75, Math.sin(a) * rad, s])
      for (let k = 0; k < 3; k++) {
        const aa = a + (r() - 0.5) * 0.12
        f.push([Math.cos(aa) * (rad - s * 0.7), 0.6 + r() * s, Math.sin(aa) * (rad - s * 0.7), PASTEL[Math.floor(r() * 6)]])
      }
    }
    return { b, f }
  }, [])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color()
    data.b.forEach(([x, y, z, sc], i) => { m.compose(p.set(x, y, z), q, s.setScalar(sc)); bushes.current.setMatrixAt(i, m) })
    bushes.current.instanceMatrix.needsUpdate = true
    data.f.forEach(([x, y, z, col], i) => {
      m.compose(p.set(x, y, z), q, s.setScalar(1)); blooms.current.setMatrixAt(i, m)
      blooms.current.setColorAt(i, c.set(col))
    })
    blooms.current.instanceMatrix.needsUpdate = true
    blooms.current.instanceColor.needsUpdate = true
  }, [data])
  return (
    <group>
      <instancedMesh ref={bushes} args={[null, null, data.b.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#9fd3b0" flatShading roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={blooms} args={[null, null, data.f.length]}>
        <dodecahedronGeometry args={[0.14, 0]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

// Glowing flowers scattered across the lawn
function GlowFlowers({ count = 150 }) {
  const heads = useRef(), stems = useRef()
  const data = useMemo(() => {
    const r = rng(31)
    const out = []
    let guard = 0
    while (out.length < count && guard++ < 5000) {
      const a = r() * Math.PI * 2, d = 2 + r() * (GARDEN_RADIUS - 2.4)
      const x = Math.cos(a) * d, z = Math.sin(a) * d
      if (Math.hypot(x - GARDEN_TREE.x, z - GARDEN_TREE.z) < 2.2) continue
      if (Math.hypot(x - GARDEN_POND.x, z - GARDEN_POND.z) < GARDEN_POND.r + 0.5) continue
      if (Math.abs(x) < 1.6 && z > 0) continue // keep the stepping-stone path clear
      if (WISH_SPOTS.some((p) => Math.hypot(x - p.x, z - p.z) < 1.1)) continue
      out.push([x, z, PASTEL[Math.floor(r() * PASTEL.length)], 0.8 + r() * 0.7, r() * 10])
    }
    return out
  }, [count])
  useLayoutEffect(() => {
    const c = new THREE.Color()
    data.forEach(([, , col], i) => heads.current.setColorAt(i, c.set(col)))
    heads.current.instanceColor.needsUpdate = true
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3()
    data.forEach(([x, z, , sc], i) => { m.compose(p.set(x, 0.22 * sc, z), q, s.setScalar(sc)); stems.current.setMatrixAt(i, m) })
    stems.current.instanceMatrix.needsUpdate = true
  }, [data])
  const m = useMemo(() => new THREE.Matrix4(), [])
  const q = useMemo(() => new THREE.Quaternion(), [])
  const p = useMemo(() => new THREE.Vector3(), [])
  const s = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    data.forEach(([x, z, , sc, ph], i) => {
      const pulse = 1 + Math.sin(t * 1.6 + ph) * 0.12
      m.compose(p.set(x + Math.sin(t + ph) * 0.03, 0.46 * sc, z), q, s.setScalar(sc * pulse))
      heads.current.setMatrixAt(i, m)
    })
    heads.current.instanceMatrix.needsUpdate = true
  })
  return (
    <group>
      <instancedMesh ref={heads} args={[null, null, data.length]}>
        <icosahedronGeometry args={[0.1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={stems} args={[null, null, data.length]}>
        <cylinderGeometry args={[0.015, 0.02, 0.44, 4]} />
        <meshStandardMaterial color="#7cc98f" />
      </instancedMesh>
    </group>
  )
}

// Big glowing wishing tree with hanging lights
function WishingTree() {
  const canopy = useRef()
  const lights = useRef()
  const puffs = useMemo(() => {
    const r = rng(5)
    return Array.from({ length: 26 }).map(() => {
      const a = r() * Math.PI * 2, d = r() * 2.6
      return [Math.cos(a) * d, 4.4 + r() * 2.2 - d * 0.3, Math.sin(a) * d, 1.0 + r() * 0.8, ['#f9c4d9', '#e3d6fb', '#ffd6e6', '#d9c8f7'][Math.floor(r() * 4)]]
    })
  }, [])
  const hangers = useMemo(() => {
    const r = rng(9)
    return Array.from({ length: 18 }).map((_, i) => {
      const a = (i / 18) * Math.PI * 2 + r() * 0.2, d = 1.6 + r() * 1.6
      return [Math.cos(a) * d, 3.2 + r() * 0.9, Math.sin(a) * d, 0.4 + r() * 0.7, PASTEL[i % 5], r() * 6]
    })
  }, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (canopy.current) {
      canopy.current.rotation.z = Math.sin(t * 0.5) * 0.015
      canopy.current.rotation.x = Math.cos(t * 0.4) * 0.012
    }
    lights.current?.children.forEach((g, i) => {
      g.rotation.z = Math.sin(t * 1.2 + hangers[i][5]) * 0.12
    })
  })
  return (
    <group position={[GARDEN_TREE.x, 0, GARDEN_TREE.z]}>
      {/* trunk + roots */}
      <mesh castShadow position={[0, 1.7, 0]}>
        <cylinderGeometry args={[0.45, 0.85, 3.4, 12]} />
        <Mat color="#b48a9a" />
      </mesh>
      {[0, 1.3, 2.6, 3.9, 5.2].map((a, i) => (
        <mesh key={i} castShadow position={[Math.cos(a) * 0.75, 0.15, Math.sin(a) * 0.75]} rotation={[Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]}>
          <cylinderGeometry args={[0.1, 0.25, 1.1, 6]} />
          <Mat color="#a97f90" />
        </mesh>
      ))}
      {[[-1, 3.6, 0.4, 0.7], [1.1, 3.7, -0.2, -0.7], [0.2, 3.9, 1, 0.3]].map(([x, y, z, rz], i) => (
        <mesh key={i} castShadow position={[x * 0.6, y, z * 0.6]} rotation={[z * 0.4, 0, rz]}>
          <cylinderGeometry args={[0.12, 0.25, 1.8, 8]} />
          <Mat color="#b48a9a" />
        </mesh>
      ))}
      <group ref={canopy}>
        {puffs.map(([x, y, z, s, c], i) => (
          <mesh key={i} castShadow position={[x, y, z]} scale={s}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.35} flatShading roughness={0.7} />
          </mesh>
        ))}
      </group>
      {/* hanging lanterns of light */}
      <group ref={lights}>
        {hangers.map(([x, y, z, len, c], i) => (
          <group key={i} position={[x, y + len, z]}>
            <mesh position={[0, -len / 2, 0]}>
              <cylinderGeometry args={[0.008, 0.008, len, 3]} />
              <meshBasicMaterial color="#fff6e9" />
            </mesh>
            <mesh position={[0, -len, 0]}>
              <sphereGeometry args={[0.1, 10, 8]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={2} />
            </mesh>
            <Glow position={[0, -len, 0]} color={c} size={0.8} opacity={0.8} />
          </group>
        ))}
      </group>
      <Glow position={[0, 5, 0]} color="#ffd6f0" size={10} opacity={0.35} />
      <pointLight position={[0, 4.5, 1.5]} color="#ffd6f0" intensity={14} distance={14} decay={1.6} />
      <Sparkles count={50} scale={[6, 4, 6]} position={[0, 4.6, 0]} size={6} speed={0.35} color="#fff3b0" />
    </group>
  )
}

// Wishing pond with ripples, lily pads and floating lights
function WishingPond() {
  const ripples = useRef()
  const water = useRef()
  const pads = useMemo(() => {
    const r = rng(41)
    return Array.from({ length: 7 }).map(() => {
      const a = r() * Math.PI * 2, d = 0.6 + r() * (GARDEN_POND.r - 1.2)
      return [Math.cos(a) * d, Math.sin(a) * d, 0.25 + r() * 0.15, r() * 6, r() > 0.45]
    })
  }, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    ripples.current?.children.forEach((m, i) => {
      const k = ((t * 0.35 + i / 3) % 1)
      m.scale.setScalar(0.3 + k * (GARDEN_POND.r - 0.4))
      m.material.opacity = 0.45 * (1 - k)
    })
    if (water.current) water.current.material.emissiveIntensity = 0.35 + Math.sin(t * 1.3) * 0.08
  })
  return (
    <group position={[GARDEN_POND.x, 0, GARDEN_POND.z]}>
      {Array.from({ length: 22 }).map((_, i) => {
        const a = (i / 22) * Math.PI * 2
        return (
          <mesh key={i} castShadow position={[Math.cos(a) * GARDEN_POND.r, 0.12, Math.sin(a) * GARDEN_POND.r]} rotation={[i, i * 2, 0]} scale={[1, 0.6, 1]}>
            <dodecahedronGeometry args={[0.32, 0]} />
            <Mat color={i % 2 ? '#efe6ff' : '#fbe3ee'} flat />
          </mesh>
        )
      })}
      <mesh ref={water} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <circleGeometry args={[GARDEN_POND.r, 48]} />
        <meshStandardMaterial color="#9fcff5" emissive="#8fb8ff" emissiveIntensity={0.35} roughness={0.1} metalness={0.2} transparent opacity={0.92} />
      </mesh>
      <group ref={ripples} position={[0, 0.07, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.92, 1, 48]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.3} depthWrite={false} />
          </mesh>
        ))}
      </group>
      {pads.map(([x, z, s, rot, lotus], i) => (
        <group key={i} position={[x, 0.08, z]}>
          <mesh rotation={[-Math.PI / 2, 0, rot]}>
            <circleGeometry args={[s, 16, 0.3, Math.PI * 2 - 0.3]} />
            <Mat color="#8fd1ab" side={THREE.DoubleSide} />
          </mesh>
          {lotus && (
            <>
              {Array.from({ length: 6 }).map((_, k) => (
                <mesh key={k} position={[Math.cos(k) * 0.08, 0.08, Math.sin(k) * 0.08]} rotation={[Math.cos(k) * 0.6, 0, Math.sin(k) * 0.6]}>
                  <coneGeometry args={[0.06, 0.2, 5]} />
                  <meshStandardMaterial color="#ffc6dd" emissive="#ff9cc2" emissiveIntensity={0.6} />
                </mesh>
              ))}
              <Glow position={[0, 0.15, 0]} color="#ffc6dd" size={0.7} opacity={0.6} />
            </>
          )}
        </group>
      ))}
      <pointLight position={[0, 1.2, 0]} color="#9fd8ff" intensity={5} distance={7} decay={1.6} />
      <Sparkles count={24} scale={[GARDEN_POND.r * 2, 1, GARDEN_POND.r * 2]} position={[0, 0.6, 0]} size={5} speed={0.3} color="#cfe9ff" />
    </group>
  )
}

// One wish orb on a pedestal. Brighter once written; rises to the sky once the wishes are sent.
function WishOrb({ index, position }) {
  const wish = WISHING_GARDEN.wishes[index]
  const written = useGame((s) => !!s.wishes[index]?.trim())
  const sent = useGame((s) => s.wishStatus === 'sent')
  const orb = useRef(), star = useRef(), ring = useRef(), rise = useRef(0)
  const starGeo = useStarGeometry(0.1)
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime + index
    if (sent) rise.current = Math.min(rise.current + dt * 0.18, 1)
    const k = rise.current
    const e = k * k
    if (orb.current) {
      orb.current.position.set(Math.sin(k * 6 + index) * k * 1.5, 1.55 + Math.sin(t * 1.8) * 0.08 + e * 26, 0)
      orb.current.scale.setScalar(Math.max(0.001, 1 - k * 0.6))
    }
    if (star.current) { star.current.rotation.y = t * 1.4; star.current.rotation.z = Math.sin(t) * 0.2 }
    if (ring.current) { ring.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.8) * 0.4; ring.current.rotation.z = t * 0.9 }
  })
  const glow = written || sent ? 1.6 : 0.9
  return (
    <group position={[position.x, 0, position.z]} userData={DYN}>
      {/* pedestal */}
      <mesh castShadow receiveShadow position={[0, 0.45, 0]}><cylinderGeometry args={[0.32, 0.42, 0.9, 16]} /><Mat color="#fffaf3" /></mesh>
      <mesh position={[0, 0.92, 0]}><cylinderGeometry args={[0.42, 0.36, 0.1, 16]} /><Mat color="#ffe7a0" metal={0.4} rough={0.4} /></mesh>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.55, 0.6, 0.1, 16]} /><Mat color={wish.color} /></mesh>
      <group ref={orb}>
        <mesh>
          <sphereGeometry args={[0.36, 24, 18]} />
          <meshStandardMaterial color={wish.color} emissive={wish.color} emissiveIntensity={glow} transparent opacity={0.85} roughness={0.15} />
        </mesh>
        <mesh ref={star} geometry={starGeo} scale={0.38}>
          <meshStandardMaterial color="#fff6c4" emissive="#ffe27a" emissiveIntensity={2} />
        </mesh>
        <mesh ref={ring}>
          <torusGeometry args={[0.55, 0.018, 8, 40]} />
          <meshBasicMaterial color="#fff6e9" transparent opacity={0.8} />
        </mesh>
        <Glow color={wish.color} size={written || sent ? 2.6 : 1.8} opacity={0.75} />
        <pointLight color={wish.color} intensity={written || sent ? 4 : 2} distance={5} decay={1.6} />
      </group>
      {!sent && <Sparkles count={14} scale={[1.2, 1.8, 1.2]} position={[0, 1.6, 0]} size={4} speed={0.5} color={wish.color} />}
    </group>
  )
}

// Stars drifting and twinkling above the garden
function FloatingStars({ count = 40 }) {
  const ref = useRef()
  const geo = useStarGeometry(0.08)
  const data = useMemo(() => {
    const r = rng(77)
    return Array.from({ length: count }).map(() => ({
      x: (r() * 2 - 1) * GARDEN_RADIUS, z: (r() * 2 - 1) * GARDEN_RADIUS, y: 2.2 + r() * 5, ph: r() * 10, s: 0.08 + r() * 0.12,
    }))
  }, [count])
  const m = useMemo(() => new THREE.Matrix4(), [])
  const q = useMemo(() => new THREE.Quaternion(), [])
  const e = useMemo(() => new THREE.Euler(), [])
  const p = useMemo(() => new THREE.Vector3(), [])
  const s = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    data.forEach((d, i) => {
      p.set(d.x + Math.sin(t * 0.3 + d.ph) * 0.6, d.y + Math.sin(t * 0.7 + d.ph) * 0.4, d.z + Math.cos(t * 0.25 + d.ph) * 0.6)
      e.set(0, t * 0.6 + d.ph, 0)
      q.setFromEuler(e)
      s.setScalar(d.s * (0.75 + Math.sin(t * 2.4 + d.ph) * 0.25))
      m.compose(p, q, s)
      ref.current.setMatrixAt(i, m)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[geo, null, count]}>
      <meshStandardMaterial color="#fff6c4" emissive="#ffe27a" emissiveIntensity={1.6} />
    </instancedMesh>
  )
}

// A dome of tiny stars in the twilight sky
function SkyStars() {
  const geo = useMemo(() => {
    const r = rng(3)
    const pts = []
    for (let i = 0; i < 500; i++) {
      const a = r() * Math.PI * 2, h = 0.12 + r() * 0.85
      const rad = 180
      pts.push(Math.cos(a) * Math.sqrt(1 - h * h) * rad, h * rad, Math.sin(a) * Math.sqrt(1 - h * h) * rad)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [])
  return (
    <points geometry={geo}>
      <pointsMaterial color="#ffffff" size={1.3} sizeAttenuation={false} transparent opacity={0.85} fog={false} />
    </points>
  )
}

function Arch() {
  // flower arch at the garden entrance, behind the spawn point
  return (
    <group position={[0, 0, GARDEN_RADIUS - 0.6]}>
      {[-1.6, 1.6].map((x) => (
        <mesh key={x} castShadow position={[x, 1.4, 0]}><cylinderGeometry args={[0.1, 0.12, 2.8, 8]} /><Mat color="#fffaf3" /></mesh>
      ))}
      <mesh castShadow position={[0, 2.8, 0]}><torusGeometry args={[1.6, 0.1, 8, 32, Math.PI]} /><Mat color="#fffaf3" /></mesh>
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 15) * Math.PI
        return (
          <mesh key={i} position={[Math.cos(a) * 1.6, 2.8 + Math.sin(a) * 1.6, 0.05]}>
            <dodecahedronGeometry args={[0.17, 0]} />
            <meshStandardMaterial color={PASTEL[i % 5]} emissive={PASTEL[i % 5]} emissiveIntensity={0.6} />
          </mesh>
        )
      })}
    </group>
  )
}

export default function Garden() {
  const quality = useGame((s) => s.quality)
  const low = quality === 'low'
  return (
    <group>
      <GlowFlowers count={low ? 80 : 170} />
      {/* everything that never moves is merged into a few draw calls (animated parts are left as they are) */}
      <StaticBatch>
        <Lawn />
        <Hedge />
        <WishingTree />
        <WishingPond />
        {WISH_SPOTS.map((p, i) => <WishOrb key={i} index={i} position={p} />)}
        <Arch />
      </StaticBatch>
      <FloatingStars count={low ? 20 : 44} />
      <SkyStars />
      <Butterflies count={low ? 6 : 12} spread={9} />
      <Sparkles count={low ? 40 : 110} scale={[GARDEN_RADIUS * 2, 5, GARDEN_RADIUS * 2]} position={[0, 2.5, 0]} size={5} speed={0.3} color="#fff3b0" opacity={0.85} />
      <ambientLight intensity={0.55} color="#ffe9f4" />
      <hemisphereLight args={['#fff0fa', '#b9a6e6', 0.6]} />
      <directionalLight castShadow={!low} position={[8, 16, 10]} intensity={0.9} color="#efe4ff" shadow-mapSize={[1024, 1024]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} />
      <pointLight position={[6, 3, 4]} color="#ffb3cf" intensity={5} distance={14} decay={1.6} />
      <pointLight position={[-2, 3, 8]} color="#c8b6f2" intensity={5} distance={14} decay={1.6} />
      <InteractMarker />
    </group>
  )
}
