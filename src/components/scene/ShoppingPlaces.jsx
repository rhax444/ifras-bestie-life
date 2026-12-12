import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Mat, Bench, Glow, useTextTexture } from './Props'
import NPC, { NPC_LOOKS } from './NPC'
import { SHOPS } from '../../config/gameConfig'
import { SHOE_STORE, ICECREAM_KIOSK, ICECREAM_BENCH, SHOE_KEEPER, ICE_KEEPER } from '../../game/layout'

function FrontSign({ text, color, position, width = 3.4 }) {
  const tex = useTextTexture(text, { w: 512, h: 128, bg: '#fffaf3', border: color, color: '#4a3b5c', size: 60 })
  return (
    <mesh position={position} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[width, width / 4]} />
      <meshStandardMaterial map={tex} />
    </mesh>
  )
}

function Scallops({ x, y, from, to, colorA, colorB, n = 10 }) {
  return Array.from({ length: n }).map((_, i) => (
    <mesh key={i} position={[x, y, from + ((to - from) * (i + 0.5)) / n]}>
      <sphereGeometry args={[0.13, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <Mat color={i % 2 ? colorA : colorB} />
    </mesh>
  ))
}

// A little sneaker (toe points +z)
function Shoe({ color, position, rotation = [0, 0, 0], scale = 1 }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow position={[0, 0.07, 0.05]} scale={[0.5, 0.42, 1]}><sphereGeometry args={[0.16, 16, 12]} /><Mat color={color} rough={0.6} /></mesh>
      <mesh castShadow position={[0, 0.12, -0.07]} scale={[0.5, 0.75, 0.6]}><sphereGeometry args={[0.13, 14, 10]} /><Mat color={color} rough={0.6} /></mesh>
      <mesh position={[0, 0.005, 0.01]} scale={[0.55, 0.14, 1.12]}><sphereGeometry args={[0.17, 16, 8]} /><Mat color="#ffffff" rough={0.5} /></mesh>
      {[0.03, 0.08].map((z) => <mesh key={z} position={[0, 0.135, z]}><boxGeometry args={[0.11, 0.012, 0.018]} /><Mat color="#ffffff" /></mesh>)}
    </group>
  )
}

// Shoe store: front faces +x (the street)
function ShoeStore() {
  const { x, z, w, d } = SHOE_STORE
  const front = w / 2
  const awning = '#ffb98a'
  return (
    // modelled with its front on +x, then turned around to face the street (-x)
    <group position={[x, 0, z]} rotation={[0, Math.PI, 0]}>
      <mesh castShadow receiveShadow position={[0, 2, 0]}><boxGeometry args={[w, 4, d]} /><Mat color="#fff0e3" /></mesh>
      <mesh castShadow position={[0, 4.2, 0]}><boxGeometry args={[w + 0.4, 0.4, d + 0.4]} /><Mat color="#fff6e9" /></mesh>
      {/* giant sneaker on the roof */}
      <Shoe color="#ffb3cf" position={[0, 4.4, 0]} rotation={[0, Math.PI / 2 - 0.45, 0]} scale={6} />
      <FrontSign text={SHOPS.shoes.name} color={awning} position={[front + 0.02, 3.35, 0]} />
      {/* striped awning */}
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={i} castShadow position={[front + 0.5, 2.65, -1.8 + i * 0.9]} rotation={[0, 0, 0.5]}>
          <boxGeometry args={[1.2, 0.06, 0.9]} />
          <Mat color={i % 2 ? '#ffffff' : awning} />
        </mesh>
      ))}
      <Scallops x={front + 1.02} y={2.32} from={-2.25} to={2.25} colorA={awning} colorB="#ffffff" n={10} />
      {/* door + window with little shoes on display */}
      <mesh position={[front + 0.03, 1.05, -1.3]}><boxGeometry args={[0.06, 2.1, 1.0]} /><Mat color="#f7a8c4" /></mesh>
      <mesh position={[front + 0.07, 1.35, -1.3]}><boxGeometry args={[0.03, 0.8, 0.65]} /><meshStandardMaterial color="#dff3ff" emissive="#fff2c4" emissiveIntensity={0.4} /></mesh>
      <mesh position={[front + 0.03, 1.4, 0.8]}><boxGeometry args={[0.06, 1.8, 2.2]} /><Mat color="#ffffff" /></mesh>
      <mesh position={[front + 0.07, 1.4, 0.8]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.0, 1.6]} /><meshStandardMaterial color="#fff7fb" emissive="#ffe9f2" emissiveIntensity={0.5} /></mesh>
      {/* two little display shelves with shoes, toes pointing at the street */}
      {[0.85, 1.55].map((y) => <mesh key={y} position={[front + 0.2, y, 0.8]}><boxGeometry args={[0.35, 0.05, 1.9]} /><Mat color="#ffffff" /></mesh>)}
      {[[0.85, 0.25, '#ff9cc2'], [0.85, 0.85, '#9fd8ff'], [0.85, 1.4, '#ffd36b'], [1.55, 0.4, '#c8b6f2'], [1.55, 1.15, '#ffb98a']].map(([y, zz, c], i) => (
        <Shoe key={i} color={c} position={[front + 0.2, y + 0.03, zz]} rotation={[0, Math.PI / 2 + (i % 2 ? 0.35 : -0.35), 0]} scale={1.15} />
      ))}
      {/* shoe-box stall by the keeper */}
      <group position={[front + 0.4, 0, 1.95]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} castShadow position={[0, 0.16 + i * 0.3, 0]} rotation={[0, i * 0.2, 0]}>
            <boxGeometry args={[0.6, 0.28, 0.4]} /><Mat color={['#ffb98a', '#f7a8c4', '#c8b6f2'][i]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

// Ice cream kiosk: counter faces +x, with a bench and parasol table in front (south side)
function IceCreamKiosk() {
  const { x, z, w, d } = ICECREAM_KIOSK
  const front = w / 2
  const scoop = useRef()
  useFrame(({ clock }) => { if (scoop.current) scoop.current.rotation.y = clock.elapsedTime * 0.6 })
  return (
    <group>
      <group position={[x, 0, z]}>
        <mesh castShadow receiveShadow position={[0, 1.7, 0]}><boxGeometry args={[w, 3.4, d]} /><Mat color="#fff3f8" /></mesh>
        {/* pastel stripes */}
        {[0.5, 1.1].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[w + 0.02, 0.18, d + 0.02]} /><Mat color="#b5ead7" /></mesh>)}
        <mesh castShadow position={[0, 3.55, 0]}><boxGeometry args={[w + 0.4, 0.3, d + 0.4]} /><Mat color="#ffb3cf" /></mesh>
        {/* giant ice cream cone on the roof */}
        <group ref={scoop} position={[0, 3.7, 0]}>
          <mesh castShadow position={[0, 0.7, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.55, 1.4, 16]} /><Mat color="#e2b07a" /></mesh>
          <mesh castShadow position={[0, 1.55, 0]}><sphereGeometry args={[0.62, 20, 16]} /><Mat color="#ffb3cf" /></mesh>
          <mesh castShadow position={[0.1, 2.05, 0.05]}><sphereGeometry args={[0.45, 18, 14]} /><Mat color="#b5ead7" /></mesh>
          <mesh position={[0.15, 2.55, 0.1]}><sphereGeometry args={[0.13, 12, 10]} /><Mat color="#ff4f8f" /></mesh>
        </group>
        <FrontSign text={SHOPS.icecream.name} color="#ff9cc2" position={[front + 0.02, 2.75, 0]} width={3.2} />
        {/* serving window + tubs of ice cream */}
        <mesh position={[front + 0.02, 1.45, -0.4]}><boxGeometry args={[0.06, 1.0, 2.2]} /><meshStandardMaterial color="#fff7fb" emissive="#ffe9f2" emissiveIntensity={0.55} /></mesh>
        <mesh position={[front + 0.25, 0.95, -0.4]}><boxGeometry args={[0.5, 0.08, 2.4]} /><Mat color="#ffffff" /></mesh>
        {['#ffb3cf', '#fff3d6', '#8a5a44', '#b5ead7', '#ffd36b'].map((c, i) => (
          <mesh key={c} position={[front + 0.28, 1.06, -1.3 + i * 0.45]}><sphereGeometry args={[0.15, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat color={c} /></mesh>
        ))}
        {/* awning over the window */}
        {Array.from({ length: 5 }).map((_, i) => (
          <mesh key={i} castShadow position={[front + 0.45, 2.15, -1.6 + i * 0.8]} rotation={[0, 0, 0.45]}>
            <boxGeometry args={[1.0, 0.05, 0.8]} />
            <Mat color={i % 2 ? '#ffffff' : '#ff9cc2'} />
          </mesh>
        ))}
        <Scallops x={front + 0.9} y={1.9} from={-2} to={2} colorA="#ff9cc2" colorB="#ffffff" n={10} />
      </group>
      {/* the bench they share (faces south, kiosk behind it) */}
      <Bench position={[ICECREAM_BENCH.x, 0, ICECREAM_BENCH.z]} rotation={Math.PI} color="#ffb3cf" />
      {/* little round table with a parasol */}
      <group position={[ICECREAM_BENCH.x + 1.65, 0, ICECREAM_BENCH.z - 0.2]}>
        <mesh castShadow position={[0, 0.35, 0]}><cylinderGeometry args={[0.05, 0.08, 0.7, 8]} /><Mat color="#fff6e9" /></mesh>
        <mesh castShadow position={[0, 0.72, 0]}><cylinderGeometry args={[0.42, 0.42, 0.05, 20]} /><Mat color="#ffffff" /></mesh>
        <mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.025, 0.025, 1.4, 6]} /><Mat color="#fff6e9" /></mesh>
        <mesh castShadow position={[0, 2.05, 0]}><coneGeometry args={[0.95, 0.45, 8]} /><Mat color="#b5ead7" flat /></mesh>
        <mesh position={[0, 0.82, 0.12]}><cylinderGeometry args={[0.06, 0.05, 0.14, 10]} /><Mat color="#c8b6f2" /></mesh>
      </group>
      <Glow position={[ICECREAM_BENCH.x, 0.6, ICECREAM_BENCH.z]} color="#ffd6e6" size={2.2} opacity={0.25} />
    </group>
  )
}

export default function ShoppingPlaces() {
  return (
    <group>
      <ShoeStore />
      <IceCreamKiosk />
      <NPC id="shoes" position={[SHOE_KEEPER.x, 0, SHOE_KEEPER.z]} rotation={-Math.PI / 2} {...NPC_LOOKS.shoes} />
      <NPC id="icecream" position={[ICE_KEEPER.x, 0, ICE_KEEPER.z]} rotation={Math.PI / 2} {...NPC_LOOKS.icecream} />
    </group>
  )
}
