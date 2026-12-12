import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Mat, useTextTexture } from './Props'
import { useGame, isBusy } from '../../store/useGame'
import { ride, updateRide } from '../../game/rideState'
import { RIDE_STOPS } from '../../game/layout'
import { player } from '../../game/playerState'
import { hamza } from '../../game/hamzaState'
import { ShoppingBag } from './HamzaCharacter'

// A cute pastel bicycle. Forward is +z. Parts that move: wheels, cranks, handlebars (steer).
function Wheel({ wheelRef, z, color }) {
  return (
    <group position={[0, 0.34, z]}>
      <group ref={wheelRef}>
        <mesh rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[0.3, 0.045, 10, 28]} /><meshStandardMaterial color="#4a3b5c" roughness={0.7} /></mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.255, 0.018, 6, 24]} /><Mat color={color} metal={0.3} rough={0.4} /></mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} rotation={[(i / 6) * Math.PI, 0, 0]}><cylinderGeometry args={[0.006, 0.006, 0.5, 4]} /><meshStandardMaterial color="#ffffff" metalness={0.6} roughness={0.3} /></mesh>
        ))}
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 0.08, 10]} /><Mat color="#ffffff" /></mesh>
      </group>
    </group>
  )
}

function Tube({ from, to, r = 0.03, color }) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to)
  const mid = a.clone().add(b).multiplyScalar(0.5)
  const len = a.distanceTo(b)
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())
  return (
    <mesh position={mid} quaternion={q} castShadow>
      <cylinderGeometry args={[r, r, len, 8]} />
      <Mat color={color} metal={0.25} rough={0.45} />
    </mesh>
  )
}

export function BikeModel({ bike, color = '#ff9cc2', accent = '#ffffff', basket = true, bags = null }) {
  const root = useRef(), front = useRef(), back = useRef(), steerRef = useRef(), crank = useRef(), rack = useRef()
  useFrame(() => {
    if (!root.current) return
    const s = Math.max(0.001, bike.show)
    root.current.visible = bike.show > 0.02
    root.current.position.set(bike.x, bike.y || 0, bike.z)
    root.current.rotation.set(0, bike.facing, bike.lean || 0)
    root.current.scale.setScalar(s < 0.999 ? 0.4 + 0.6 * s + Math.sin(s * Math.PI) * 0.15 : 1)
    if (front.current) front.current.rotation.x = bike.wheel
    if (back.current) back.current.rotation.x = bike.wheel
    if (steerRef.current) steerRef.current.rotation.y = bike.steer
    if (crank.current) crank.current.rotation.x = bike.pedal
    // Hamza's rear rack carries her shopping bags
    if (rack.current && bags) {
      rack.current.children.forEach((g, i) => {
        if (!i) return
        g.visible = i - 1 < Math.min(3, bags.length)
        const col = bags[i - 1]
        const mat = g.children[0]?.children[2]?.material
        if (col && mat && g.userData.col !== col) { g.userData.col = col; mat.color.set(col) }
      })
    }
  })
  return (
    <group ref={root}>
      {/* soft contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={[0.5, 1.3, 1]}>
        <circleGeometry args={[0.55, 20]} />
        <meshBasicMaterial color="#6a4b7a" transparent opacity={0.16} depthWrite={false} />
      </mesh>
      <Wheel wheelRef={back} z={-0.5} color={color} />
      {/* frame */}
      <Tube from={[0, 0.34, -0.5]} to={[0, 0.36, 0.02]} color={color} />
      <Tube from={[0, 0.34, -0.5]} to={[0, 0.82, -0.14]} color={color} />
      <Tube from={[0, 0.36, 0.02]} to={[0, 0.84, -0.16]} r={0.035} color={color} />
      <Tube from={[0, 0.36, 0.02]} to={[0, 0.86, 0.36]} r={0.038} color={color} />
      <Tube from={[0, 0.72, -0.1]} to={[0, 0.84, 0.34]} r={0.03} color={color} />
      {/* saddle */}
      <mesh castShadow position={[0, 0.88, -0.17]} scale={[1, 0.5, 1.5]}><sphereGeometry args={[0.1, 14, 10]} /><Mat color="#fff6e9" rough={0.6} /></mesh>
      {/* cranks + pedals */}
      <group ref={crank} position={[0, 0.36, 0.02]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 0.04, 14]} /><Mat color={accent} metal={0.4} rough={0.3} /></mesh>
        {[-1, 1].map((sd) => (
          <group key={sd} rotation={[sd > 0 ? 0 : Math.PI, 0, 0]}>
            <mesh position={[sd * 0.08, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.015, 0.015, 0.16, 6]} /><Mat color="#d9dde6" metal={0.6} rough={0.3} /></mesh>
            <mesh position={[sd * 0.13, 0, 0.16]}><boxGeometry args={[0.1, 0.025, 0.06]} /><Mat color="#4a3b5c" /></mesh>
          </group>
        ))}
      </group>
      {/* fork, front wheel, handlebars and basket turn together */}
      <group ref={steerRef} position={[0, 0, 0.42]}>
        <Tube from={[0, 0.9, -0.04]} to={[0, 0.34, 0.1]} r={0.028} color={color} />
        <Wheel wheelRef={front} z={0.1} color={color} />
        <mesh castShadow position={[0, 0.98, -0.07]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.56, 8]} /><Mat color={accent} metal={0.4} rough={0.3} /></mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.27, 0.98, -0.07]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.1, 8]} /><Mat color="#fff6e9" /></mesh>)}
        <mesh position={[0, 0.9, 0.04]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.04, 0.05, 12]} /><meshStandardMaterial color="#fff3c4" emissive="#ffd27a" emissiveIntensity={0.6} /></mesh>
        {basket && (
          <group position={[0, 0.82, 0.2]}>
            <mesh castShadow><boxGeometry args={[0.32, 0.2, 0.24]} /><Mat color="#e9c9a8" rough={0.9} /></mesh>
            {[[-0.08, 0], [0.06, 0.05], [0, -0.06], [0.1, -0.04]].map(([fx, fz], i) => (
              <mesh key={i} position={[fx, 0.13, fz]}><dodecahedronGeometry args={[0.06, 0]} /><Mat color={['#ff9cc2', '#ffd36b', '#c8b6f2', '#ffffff'][i]} /></mesh>
            ))}
          </group>
        )}
      </group>
      {bags && (
        <group ref={rack} position={[0, 0.78, -0.5]}>
          <mesh castShadow><boxGeometry args={[0.3, 0.03, 0.42]} /><Mat color="#d9dde6" metal={0.5} rough={0.35} /></mesh>
          {[0, 1, 2].map((i) => (
            <group key={i} position={[(i - 1) * 0.12, 0.5, (i % 2) * 0.12 - 0.06]} rotation={[0, (i - 1) * 0.4, 0]} scale={1.55} visible={false}>
              <ShoppingBag />
            </group>
          ))}
        </group>
      )}
      {/* bell / little bow on the saddle post */}
      <mesh position={[0, 0.78, -0.2]}><sphereGeometry args={[0.04, 8, 6]} /><Mat color={accent} /></mesh>
    </group>
  )
}

// The glowing ring that marks the next stop on the ride
function StopMarker() {
  const ring = useRef(), beam = useRef(), sign = useRef()
  const texes = RIDE_STOPS.map((st) => useTextTexture(`${st.emoji} ${st.name}`, { w: 512, h: 128, size: 52, bg: '#ffffff', border: '#f07aa8', color: '#e5739d' })) // eslint-disable-line react-hooks/rules-of-hooks
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const on = ride.stage === 'riding' && ride.next < RIDE_STOPS.length
    for (const r of [ring, beam, sign]) if (r.current) r.current.visible = on
    if (!on) return
    const st = RIDE_STOPS[ride.next]
    ring.current.position.set(st.x, 0.06, st.z)
    ring.current.scale.setScalar(st.r * (1 + Math.sin(t * 2.4) * 0.04))
    beam.current.position.set(st.x, 3, st.z)
    beam.current.material.opacity = 0.16 + Math.sin(t * 2) * 0.05
    sign.current.position.set(st.x, 4.2 + Math.sin(t * 2) * 0.12, st.z)
    sign.current.material.map = texes[ride.next]
  })
  return (
    <group>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.86, 1, 48]} />
        <meshBasicMaterial color="#ff9cc2" transparent opacity={0.75} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={beam} visible={false}>
        <cylinderGeometry args={[0.5, 1.2, 6, 20, 1, true]} />
        <meshBasicMaterial color="#ffd6e6" transparent opacity={0.18} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <sprite ref={sign} scale={[3.2, 0.8, 1]} visible={false}>
        <spriteMaterial transparent depthWrite={false} />
      </sprite>
    </group>
  )
}

// Soft hearts that float up around the two of them at the end of the ride
function EndingHearts() {
  const group = useRef()
  const tex = useTextTexture('❤', { w: 128, h: 128, size: 100, bg: 'rgba(0,0,0,0)', border: 'rgba(0,0,0,0)', color: '#ff6fa3' })
  useFrame(({ clock }) => {
    if (!group.current) return
    const k = ride.hearts
    group.current.visible = k > 0.01
    if (!group.current.visible) return
    const t = clock.elapsedTime
    const cx = (player.x + hamza.x) / 2, cz = (player.z + hamza.z) / 2
    group.current.children.forEach((sp, i) => {
      const life = (t * 0.22 + i / 14) % 1
      const a = i * 2.4
      sp.position.set(cx + Math.cos(a) * (0.8 + (i % 3) * 0.5), 0.8 + life * 3.2, cz + Math.sin(a) * (0.8 + (i % 3) * 0.5))
      sp.scale.setScalar((0.18 + (i % 4) * 0.05) * Math.sin(life * Math.PI))
      sp.material.opacity = k * Math.sin(life * Math.PI) * 0.9
    })
  })
  return (
    <group ref={group} visible={false}>
      {Array.from({ length: 14 }).map((_, i) => (
        <sprite key={i}>
          <spriteMaterial map={tex} transparent depthWrite={false} />
        </sprite>
      ))}
    </group>
  )
}

// Takes the snapshot for a photo stop: render once, then copy the middle of the canvas as a 4:3 photo
function PhotoCamera() {
  const { gl, scene, camera } = useThree()
  const last = useRef(useGame.getState().photoRequest)
  useFrame(() => {
    const req = useGame.getState().photoRequest
    if (req === last.current) return
    last.current = req
    gl.render(scene, camera)
    const src = gl.domElement
    const W = src.width, H = src.height
    let w = W, h = Math.round(W * 0.75)
    if (h > H) { h = H; w = Math.round(H / 0.75) }
    const out = document.createElement('canvas')
    out.width = Math.min(960, w); out.height = Math.round(out.width * 0.75)
    out.getContext('2d').drawImage(src, (W - w) / 2, (H - h) / 2, w, h, 0, 0, out.width, out.height)
    useGame.getState().photoTaken(out.toDataURL('image/jpeg', 0.88))
  })
  return null
}

export default function RideScene() {
  useFrame((_, dtRaw) => {
    const s = useGame.getState()
    if (s.scene !== 'town') return
    updateRide(Math.min(dtRaw, 0.05), { isUnlocked: s.unlocked, busy: isBusy(s) && ride.stage !== 'mounting' })
    s.rideTick?.()
  })
  return (
    <group>
      <BikeModel bike={ride.ifraBike} color="#ff9cc2" accent="#ffffff" />
      <BikeModel bike={ride.hamzaBike} color="#8fb8e8" accent="#ffffff" basket={false} bags={hamza.bags} />
      <StopMarker />
      <EndingHearts />
      <PhotoCamera />
    </group>
  )
}
