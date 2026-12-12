import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import HamzaCharacter, { ShoppingBag } from './HamzaCharacter'
import { useTextTexture } from './Props'
import { useGame, isBusy } from '../../store/useGame'
import { hamza, updateHamza } from '../../game/hamzaState'
import { ICECREAM_BENCH, groundHeight } from '../../game/layout'
import { ride, SEAT_Y } from '../../game/rideState'

// Hamza in the town: waits by the Shopping Street sign, then follows Ifra around carrying her bags
export default function Hamza() {
  const root = useRef(), marker = useRef(), invite = useRef(), pile = useRef(), shadow = useRef()
  const eTex = useTextTexture('E', { w: 128, h: 128, size: 76, bg: '#ffffff', border: '#8f74d6', color: '#8f74d6' })
  const bubbleTex = useTextTexture('🛍️', { w: 128, h: 128, size: 70, bg: '#ffffff', border: '#f07aa8', color: '#e5739d' })

  useFrame(({ clock }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const s = useGame.getState()
    const t = clock.elapsedTime
    if (s.scene !== 'town') return
    updateHamza(dt, { isUnlocked: s.unlocked, busy: isBusy(s), shopDay: s.shopDay, talking: !!s.dialog })
    if (!root.current) return
    if (hamza.riding) {
      // sit back on the saddle
      root.current.position.set(hamza.x - Math.sin(hamza.facing) * 0.15, ride.hamzaBike.y + SEAT_Y, hamza.z - Math.cos(hamza.facing) * 0.15)
      root.current.rotation.set(0, hamza.facing, ride.hamzaBike.lean)
    } else {
      root.current.position.set(hamza.x, hamza.sitting ? 0.06 : groundHeight(hamza.x, hamza.z) + (hamza.hopY || 0), hamza.z)
      root.current.rotation.set(0, hamza.facing, 0)
    }
    shadow.current.visible = !hamza.riding

    // a little shopping-bag bubble while he waits to invite her
    const waiting = hamza.mode === 'waiting' && (s.shopDay === 'idle' || s.shopDay === 'done')
    invite.current.visible = waiting && s.nearby !== 'hamza'
    invite.current.position.y = 2.15 + Math.sin(t * 3) * 0.08
    marker.current.visible = s.nearby === 'hamza' && !s.dialog && !s.panel && s.phase === 'playing'
    marker.current.position.y = 2.15 + Math.sin(t * 4) * 0.08

    // while they sit, the bags rest in a neat pile at the end of the bench
    pile.current.visible = hamza.sitting || hamza.giving
    pile.current.children.forEach((g, i) => {
      g.visible = i < hamza.bags.length
      const col = hamza.bags[i]
      const mat = g.children[0]?.children[2]?.material
      if (col && mat && g.userData.col !== col) { g.userData.col = col; mat.color.set(col) }
    })
  })

  return (
    <group>
      <group ref={root}>
        <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <circleGeometry args={[0.38, 20]} />
          <meshBasicMaterial color="#6a4b7a" transparent opacity={0.16} depthWrite={false} />
        </mesh>
        <group scale={0.92}>
          <HamzaCharacter anim={hamza} />
        </group>
        <sprite ref={invite} scale={[0.45, 0.45, 0.45]} position={[0, 2.15, 0]}>
          <spriteMaterial map={bubbleTex} transparent depthWrite={false} />
        </sprite>
        <sprite ref={marker} scale={[0.4, 0.4, 0.4]} position={[0, 2.15, 0]} visible={false}>
          <spriteMaterial map={eTex} transparent depthTest={false} />
        </sprite>
      </group>
      <group ref={pile} position={[ICECREAM_BENCH.x - 1.4, 0, ICECREAM_BENCH.z - 0.2]} visible={false}>
        {Array.from({ length: 6 }).map((_, i) => (
          <group key={i} position={[(i % 2) * 0.26 - 0.13, 0.47, Math.floor(i / 2) * 0.34 - 0.34]} rotation={[0, (i % 3) * 0.35 - 0.35, 0]} scale={1.5}>
            <ShoppingBag />
          </group>
        ))}
      </group>
    </group>
  )
}
