import { useMemo, useRef, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Mat, Sign, Bench, Bush, Glow, House, Trees, FenceLine } from './Props'
import { Water, Ripples, Duck } from './Park'
import { Bunting } from './Shops'
import {
  LOOP, LOOP_W, LAKE, STREAM, LOOP_BRIDGE, FLOWER_GARDEN, HIDDEN_PATH, VIEWPOINT, PASTEL_LANE, PASTEL_COTTAGES, SCENIC_TREES, SCENIC_BENCHES, rng,
} from '../../game/layout'

const PETALS = ['#ff9cc2', '#ffd36b', '#c8b6f2', '#ffffff', '#ffb98a', '#9fd8ff', '#ff7eb3']

// Dense instanced flowers for beds (one draw call for all of them)
function FlowerPatch({ points }) {
  const heads = useRef(), stems = useRef()
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color()
    points.forEach(([x, y, z, col, sc], i) => {
      s.setScalar(sc)
      p.set(x, y + 0.36 * sc, z); m.compose(p, q, s); heads.current.setMatrixAt(i, m); heads.current.setColorAt(i, c.set(col))
      p.set(x, y + 0.18 * sc, z); m.compose(p, q, s); stems.current.setMatrixAt(i, m)
    })
    heads.current.instanceMatrix.needsUpdate = true
    heads.current.instanceColor.needsUpdate = true
    stems.current.instanceMatrix.needsUpdate = true
  }, [points])
  return (
    <group>
      <instancedMesh ref={heads} args={[null, null, points.length]}>
        <dodecahedronGeometry args={[0.12, 0]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={stems} args={[null, null, points.length]}>
        <cylinderGeometry args={[0.015, 0.02, 0.36, 4]} />
        <meshStandardMaterial color="#7cc98f" />
      </instancedMesh>
    </group>
  )
}

// ---------- Pastel Lane: cottages, picket fences and bunting along the east side of the loop ----------
function PastelLane() {
  const x0 = LOOP + LOOP_W / 2 + 0.9
  return (
    <group>
      {PASTEL_COTTAGES.map(([x, z, w, d, wall, roof, rot], i) => <House key={i} x={x} z={z} w={w} d={d} wall={wall} roof={roof} rot={rot} />)}
      {PASTEL_LANE.zs.map((z, i) => (
        <group key={i}>
          <FenceLine from={[x0, z - 3.4]} to={[x0, z - 1.2]} color="#ffffff" h={0.7} spacing={0.75} />
          <FenceLine from={[x0, z + 1.2]} to={[x0, z + 3.4]} color="#ffffff" h={0.7} spacing={0.75} />
          <Bush position={[x0 + 1.2, 0, z - 2.6]} scale={0.8} flowers={PETALS[i]} />
          <Bush position={[x0 + 1.2, 0, z + 2.6]} scale={0.8} flowers={PETALS[i + 2]} />
          {/* mailbox */}
          <group position={[x0 + 0.1, 0, z + 1.6]}>
            <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.04, 0.04, 1, 6]} /><Mat color="#b88a6a" /></mesh>
            <mesh position={[0, 1.05, 0]} scale={[1.4, 1, 1]}><boxGeometry args={[0.28, 0.22, 0.2]} /><Mat color={['#ff9cc2', '#7cc9a6', '#ffd36b', '#a48ae6'][i]} /></mesh>
          </group>
        </group>
      ))}
      {/* bunting strung across the lane */}
      {[31, 9, -2].map((z) => <Bunting key={z} from={[LOOP - LOOP_W / 2 - 0.2, z]} to={[LOOP + LOOP_W / 2 + 0.6, z + 0.1]} y={3.8} />)}
      {[31, 9, -2].flatMap((z) => [LOOP - LOOP_W / 2 - 0.2, LOOP + LOOP_W / 2 + 0.6].map((x) => (
        <mesh key={`${x}${z}`} position={[x, 1.95, z]}><cylinderGeometry args={[0.06, 0.07, 3.9, 6]} /><Mat color="#fff6e9" /></mesh>
      )))}
      <Sign position={[LOOP - LOOP_W / 2 - 1.2, 0, 16.5]} rotation={[0, Math.PI / 2, 0]} text="Pastel Lane" sub="the prettiest street in town" width={2.4} height={0.8} border="#f59bbf" />
    </group>
  )
}

// ---------- The Flower Garden ----------
function FlowerGarden() {
  const { x, z } = FLOWER_GARDEN
  const points = useMemo(() => {
    const r = rng(314)
    const pts = []
    // raised beds
    for (const [dx, dz] of [[-6, -4.5], [-6, 4.5], [6, -4.5], [6, 4.5]]) {
      const col = PETALS[Math.floor(r() * PETALS.length)], col2 = PETALS[Math.floor(r() * PETALS.length)]
      for (let i = 0; i < 46; i++) pts.push([x + dx + (r() - 0.5) * 3.1, 0.55, z + dz + (r() - 0.5) * 1.9, r() > 0.4 ? col : col2, 0.8 + r() * 0.4])
    }
    // heart-shaped bed in the middle
    for (let i = 0; i < 110; i++) {
      const t = r() * Math.PI * 2, k = Math.sqrt(r())
      const hx = 16 * Math.sin(t) ** 3, hz = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
      pts.push([x + 2.2 - (hz / 17) * 1.9 * k, 0, z + (hx / 17) * 1.9 * k, r() > 0.25 ? '#ff7eb3' : '#ffffff', 0.85 + r() * 0.3])
    }
    // flower borders along the garden edge
    for (let i = 0; i < 90; i++) {
      const a = r() * Math.PI * 2
      const rad = 9.6 + r() * 1.2
      const px = x + Math.cos(a) * rad, pz = z + Math.sin(a) * rad
      if (px < x - 7.8 && Math.abs(pz - z) < 3) continue // keep the entrance clear
      pts.push([px, 0, pz, PETALS[Math.floor(r() * PETALS.length)], 0.7 + r() * 0.5])
    }
    return pts
  }, [x, z])
  return (
    <group>
      {/* soft lawn + gravel circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.008, z]} receiveShadow><circleGeometry args={[10.8, 48]} /><Mat color="#cdeeb4" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x + 2.5, 0.014, z]} receiveShadow><ringGeometry args={[2.6, 4.2, 40]} /><Mat color="#f3dcc1" /></mesh>
      {/* raised beds */}
      {[[-6, -4.5], [-6, 4.5], [6, -4.5], [6, 4.5]].map(([dx, dz], i) => (
        <group key={i} position={[x + dx, 0, z + dz]}>
          <mesh castShadow receiveShadow position={[0, 0.27, 0]}><boxGeometry args={[3.4, 0.54, 2.2]} /><Mat color="#fff6e9" /></mesh>
          <mesh position={[0, 0.55, 0]}><boxGeometry args={[3.2, 0.04, 2.0]} /><Mat color="#a7795a" /></mesh>
        </group>
      ))}
      <FlowerPatch points={points} />
      {/* rose arch at the entrance */}
      <group position={[x - 1.2, 0, z]} rotation={[0, Math.PI / 2, 0]}>
        {[-1.9, 1.9].map((px) => <mesh key={px} castShadow position={[px, 1.3, 0]}><cylinderGeometry args={[0.09, 0.09, 2.6, 8]} /><Mat color="#ffffff" /></mesh>)}
        <mesh castShadow position={[0, 2.6, 0]}><torusGeometry args={[1.9, 0.09, 8, 28, Math.PI]} /><Mat color="#ffffff" /></mesh>
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i / 15) * Math.PI
          return <mesh key={i} position={[Math.cos(a) * 1.9, 2.6 + Math.sin(a) * 1.9, 0.05]}><icosahedronGeometry args={[0.2, 0]} /><Mat color={i % 3 ? '#ff9cc2' : '#a7dcb5'} flat /></mesh>
        })}
      </group>
      {/* little gazebo fountain */}
      <group position={[x + 3.5, 0, z]}>
        <mesh castShadow position={[0, 0.3, 0]}><cylinderGeometry args={[1.3, 1.4, 0.6, 24]} /><Mat color="#fff6e9" /></mesh>
        <Water radius={1.12} position={[0, 0.61, 0]} />
        <mesh castShadow position={[0, 1.1, 0]}><cylinderGeometry args={[0.12, 0.18, 1.1, 10]} /><Mat color="#fff6e9" /></mesh>
        <mesh castShadow position={[0, 1.7, 0]}><sphereGeometry args={[0.35, 16, 12]} /><Mat color="#c8b6f2" /></mesh>
      </group>
      <Sign position={[x - 9.4, 0, z - 6.2]} rotation={[0, Math.PI / 2, 0]} text="The Flower Garden" sub="please smell responsibly" width={2.6} height={0.85} border="#7cc9a6" />
    </group>
  )
}

// ---------- Stream from the park creek to the lake, with an arched bridge on the loop ----------
function Stream() {
  const len = STREAM.z2 - STREAM.z1
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[STREAM.x, 0.006, (STREAM.z1 + STREAM.z2) / 2]}><planeGeometry args={[STREAM.w + 0.7, len]} /><Mat color="#c9b38f" /></mesh>
      <Water shape="plane" size={[STREAM.w, len]} position={[STREAM.x, 0.03, (STREAM.z1 + STREAM.z2) / 2]} />
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh key={i} castShadow position={[STREAM.x + (i % 2 ? 1.45 : -1.45), 0.08, STREAM.z1 + 1 + i * (len / 14)]} scale={[0.32, 0.18, 0.3]}>
          <dodecahedronGeometry args={[1, 0]} /><Mat color={i % 3 ? '#e7dccb' : '#d9cfe8'} flat />
        </mesh>
      ))}
    </group>
  )
}

function LoopBridge() {
  const { x, z, len, w } = LOOP_BRIDGE
  const n = 12
  return (
    <group position={[x, 0, z]}>
      {Array.from({ length: n }).map((_, i) => {
        const k = (i + 0.5) / n
        const y = Math.sin(k * Math.PI) * 0.45
        return (
          <mesh key={i} castShadow receiveShadow position={[-len / 2 + k * len, y + 0.05, 0]} rotation={[0, 0, -Math.cos(k * Math.PI) * 0.24]}>
            <boxGeometry args={[len / n + 0.03, 0.1, w - 0.2]} />
            <Mat color={i % 2 ? '#e9c9a8' : '#f2d6b8'} />
          </mesh>
        )
      })}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0, s * (w / 2 + 0.05)]}>
          {Array.from({ length: 7 }).map((_, i) => {
            const k = i / 6
            return <mesh key={i} castShadow position={[-len / 2 + k * len, Math.sin(k * Math.PI) * 0.45 + 0.45, 0]}><cylinderGeometry args={[0.06, 0.06, 0.8, 6]} /><Mat color="#ffffff" /></mesh>
          })}
          {Array.from({ length: 10 }).map((_, i) => {
            const k = (i + 0.5) / 10
            return <mesh key={'r' + i} position={[-len / 2 + k * len, Math.sin(k * Math.PI) * 0.45 + 0.85, 0]} rotation={[0, 0, -Math.cos(k * Math.PI) * 0.24]}><boxGeometry args={[len / 10 + 0.04, 0.07, 0.07]} /><Mat color="#ffb3cf" /></mesh>
          })}
        </group>
      ))}
    </group>
  )
}

// ---------- Lakeside ----------
function Lake() {
  const { x, z, r } = LAKE
  const reeds = useMemo(() => {
    const g = rng(8)
    return Array.from({ length: 26 }).map(() => {
      const a = Math.PI * 0.15 + g() * Math.PI * 1.3
      return [x + Math.cos(a) * (r + 0.1), z + Math.sin(a) * (r + 0.1), 0.6 + g() * 0.6]
    })
  }, [x, z, r])
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.006, z]}><circleGeometry args={[r + 0.9, 48]} /><Mat color="#f1dfbf" /></mesh>
      <Water radius={r} position={[x, 0.03, z]} />
      <Ripples position={[x + 1.5, 0.05, z - 1]} count={3} max={2.4} />
      <Duck position={[x - 1.6, 0.12, z - 0.5]} />
      <Duck position={[x + 2.4, 0.12, z + 1.6]} />
      {[[1.2, -2.4], [-2.6, 1.8], [3.1, 2.6], [-0.8, -3.6], [0.4, 3.2]].map(([dx, dz], i) => (
        <group key={i} position={[x + dx, 0.05, z + dz]}>
          <mesh rotation={[-Math.PI / 2, 0, i]}><circleGeometry args={[0.42, 14, 0.3, Math.PI * 1.8]} /><Mat color="#8fd19a" /></mesh>
          {i % 2 === 0 && <mesh position={[0.05, 0.08, 0.05]}><sphereGeometry args={[0.1, 8, 6]} /><Mat color="#ffb3cf" /></mesh>}
        </group>
      ))}
      {reeds.map(([rx, rz, h], i) => (
        <group key={i} position={[rx, 0, rz]}>
          <mesh position={[0, h / 2, 0]} rotation={[0, 0, (i % 3 - 1) * 0.12]}><cylinderGeometry args={[0.03, 0.035, h, 4]} /><Mat color="#7cc98f" /></mesh>
          <mesh position={[0, h, 0]}><capsuleGeometry args={[0.05, 0.16, 2, 6]} /><Mat color="#a7795a" /></mesh>
        </group>
      ))}
      {/* a little dock on the west shore */}
      <group position={[x - r + 0.6, 0, z + 0.4]}>
        <mesh castShadow receiveShadow position={[0.6, 0.22, 0]}><boxGeometry args={[2.6, 0.12, 1.4]} /><Mat color="#e9c9a8" /></mesh>
        {[[-0.6, -0.6], [-0.6, 0.6], [1.8, -0.6], [1.8, 0.6]].map(([px, pz], i) => <mesh key={i} position={[px, 0.12, pz]}><cylinderGeometry args={[0.07, 0.07, 0.5, 6]} /><Mat color="#b88a6a" /></mesh>)}
      </group>
      <Sign position={[-5.5, 0, -49]} rotation={[0, 0.3, 0]} text="Lakeside" sub="ducks have right of way" width={2} height={0.7} border="#9fd8ff" />
    </group>
  )
}

// ---------- The Hidden Path: a lantern-lit tunnel of blossom trees ----------
function HiddenPath() {
  const lights = useRef()
  useFrame(({ clock }) => {
    if (!lights.current) return
    lights.current.children.forEach((m, i) => { m.material.emissiveIntensity = 0.8 + Math.sin(clock.elapsedTime * 2 + i) * 0.3 })
  })
  const span = HIDDEN_PATH.z2 - HIDDEN_PATH.z1
  return (
    <group>
      {/* string of lanterns along the tunnel */}
      <group ref={lights}>
        {Array.from({ length: 16 }).map((_, i) => (
          <mesh key={i} position={[HIDDEN_PATH.x + Math.sin(i * 1.3) * 1.2, 3.1 + Math.sin(i * 0.9) * 0.15, HIDDEN_PATH.z1 + 2 + (i * (span - 4)) / 15]}>
            <sphereGeometry args={[0.16, 10, 8]} />
            <meshStandardMaterial color="#fff3c4" emissive={['#ffd27a', '#ff9cc2', '#c8b6f2'][i % 3]} emissiveIntensity={1} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* bushes that hide the entrances from the loop */}
      {[HIDDEN_PATH.z1, HIDDEN_PATH.z2].flatMap((z) => [-1, 1].map((s) => (
        <Bush key={`${z}${s}`} position={[-LOOP - LOOP_W / 2 - 1.6, 0, z + s * 3.4]} scale={1.25} color="#9fdcbc" flowers="#ffffff" />
      )))}
      <Sign position={[-LOOP - LOOP_W / 2 - 1.2, 0, HIDDEN_PATH.z2 + 3.9]} rotation={[0, -Math.PI / 2, 0]} text="🤫 shortcut" width={1.3} height={0.5} post={0.8} border="#c8b6f2" />
      <Glow position={[HIDDEN_PATH.x, 1.5, 0]} color="#ffe6f2" size={7} opacity={0.18} />
    </group>
  )
}

// ---------- Sunset Viewpoint: a wooden deck at the island's edge ----------
function Viewpoint() {
  const { x, z } = VIEWPOINT
  return (
    <group position={[x, 0, z]}>
      <mesh receiveShadow castShadow position={[0, 0.12, 1.2]}><boxGeometry args={[12.4, 0.24, 7.6]} /><Mat color="#e9c9a8" /></mesh>
      {Array.from({ length: 12 }).map((_, i) => <mesh key={i} position={[-5.7 + i * 1.04, 0.245, 1.2]}><boxGeometry args={[0.04, 0.01, 7.5]} /><Mat color="#d8b38f" /></mesh>)}
      {/* railings */}
      {Array.from({ length: 13 }).map((_, i) => <mesh key={i} castShadow position={[-6 + i, 0.75, 4.8]}><cylinderGeometry args={[0.06, 0.06, 1.0, 6]} /><Mat color="#ffffff" /></mesh>)}
      <mesh castShadow position={[0, 1.25, 4.8]}><boxGeometry args={[12.4, 0.1, 0.12]} /><Mat color="#ffb3cf" /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          {Array.from({ length: 8 }).map((_, i) => <mesh key={i} castShadow position={[s * 6.2, 0.75, -2.4 + i]}><cylinderGeometry args={[0.06, 0.06, 1.0, 6]} /><Mat color="#ffffff" /></mesh>)}
          <mesh castShadow position={[s * 6.2, 1.25, 1.2]}><boxGeometry args={[0.12, 0.1, 7.4]} /><Mat color="#ffb3cf" /></mesh>
          {/* lantern posts */}
          <group position={[s * 5.6, 0, -2.2]}>
            <mesh castShadow position={[0, 1.1, 0]}><cylinderGeometry args={[0.06, 0.08, 2.2, 8]} /><Mat color="#8f74d6" /></mesh>
            <mesh position={[0, 2.3, 0]}><sphereGeometry args={[0.22, 12, 10]} /><meshStandardMaterial color="#fff3c4" emissive="#ffd27a" emissiveIntensity={1.2} toneMapped={false} /></mesh>
          </group>
          {/* flower pots */}
          <group position={[s * 5.3, 0.24, 4]}>
            <mesh castShadow position={[0, 0.25, 0]}><cylinderGeometry args={[0.35, 0.28, 0.5, 12]} /><Mat color="#f7a8c4" /></mesh>
            {[0, 1, 2, 3].map((k) => <mesh key={k} position={[Math.cos(k * 1.6) * 0.18, 0.6, Math.sin(k * 1.6) * 0.18]}><dodecahedronGeometry args={[0.13, 0]} /><Mat color={PETALS[k + (s > 0 ? 2 : 0)]} /></mesh>)}
          </group>
        </group>
      ))}
      {/* heart arch where the two of them stand */}
      <group position={[0, 0.24, 3.4]}>
        {[-1.5, 1.5].map((px) => <mesh key={px} castShadow position={[px, 1.2, 0]}><cylinderGeometry args={[0.07, 0.07, 2.4, 8]} /><Mat color="#ffffff" /></mesh>)}
        {Array.from({ length: 22 }).map((_, i) => {
          const t = (i / 21) * Math.PI * 2
          const hx = 16 * Math.sin(t) ** 3, hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
          return <mesh key={i} position={[(hx / 16) * 0.75, 3.05 + (hy / 16) * 0.7, 0]}><icosahedronGeometry args={[0.13, 0]} /><Mat color={i % 4 ? '#ff9cc2' : '#ffffff'} flat /></mesh>
        })}
      </group>
      {/* telescope */}
      <group position={[3.6, 0.24, 3.6]}>
        <mesh castShadow position={[0, 0.55, 0]}><cylinderGeometry args={[0.05, 0.12, 1.1, 8]} /><Mat color="#8f74d6" /></mesh>
        <mesh castShadow position={[0, 1.2, 0.1]} rotation={[1.2, 0, 0]}><cylinderGeometry args={[0.1, 0.14, 0.8, 12]} /><Mat color="#c8b6f2" metal={0.3} rough={0.4} /></mesh>
      </group>
      <Sign position={[-3.3, 0, -4.6]} text="Sunset Point" sub="best view in the whole little world" width={2.6} height={0.85} border="#f0b45e" />
    </group>
  )
}

// small benches and bushes along the loop, so the new land has places to pause
function LoopDecor() {
  const bushes = [[-LOOP - 4, -10], [-LOOP - 4, 10], [LOOP + 4.2, -14], [10, LOOP + 4], [-10, LOOP + 4], [-14, -LOOP - 4], [36, -LOOP - 4.2], [LOOP - 4, 40], [-LOOP + 4, -40], [-LOOP + 4, 40]]
  return (
    <group>
      {SCENIC_BENCHES.map(([x, z, r, y = 0], i) => <Bench key={i} position={[x, y, z]} rotation={r} color={['#f7a8c4', '#c8b6f2', '#a9d6f5', '#ffb3cf'][i % 4]} />)}
      {bushes.map(([x, z], i) => <Bush key={i} position={[x, 0, z]} scale={0.9 + (i % 3) * 0.15} flowers={PETALS[i % PETALS.length]} />)}
    </group>
  )
}

export default function Scenic() {
  return (
    <group>
      <Trees list={SCENIC_TREES} />
      <PastelLane />
      <FlowerGarden />
      <Stream />
      <LoopBridge />
      <Lake />
      <HiddenPath />
      <Viewpoint />
      <LoopDecor />
    </group>
  )
}
