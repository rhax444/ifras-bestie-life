import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Mark a subtree as dynamic (animated, or driven by game state): StaticBatch never merges it.
export const DYN = Object.freeze({ dynamic: true })

// StaticBatch: draws the same scene with far fewer draw calls.
// A few frames after its children mount, it watches them for a moment, then merges every mesh that
// never moved or changed into one mesh per (material, shadow flags, map cell). The originals stay in
// the scene, hidden, so React keeps owning them; anything animated, marked with DYN, transparent or
// instanced is left exactly as it is. If a merged original is later removed, the batch rebuilds.

const SETTLE = 20 // frames to wait for textures / layout to settle
const OBSERVE = 45 // frames to watch for anything that moves or changes
const BUDGET_MS = 4 // per-frame time for building merged meshes
const tmpM = new THREE.Matrix4(), tmpInv = new THREE.Matrix4()

// colour is left out on purpose: it is baked into vertex colours, so meshes that differ only by colour share a draw
function materialKey(m) {
  return [
    m.type, m.emissive?.getHexString(), m.emissiveIntensity, m.roughness, m.metalness,
    m.flatShading, m.side, m.map?.uuid, m.opacity, m.toneMapped, m.depthWrite, m.depthTest, m.fog, m.vertexColors, m.alphaTest,
  ].join('|')
}

function eligible(o) {
  if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.morphTargetInfluences) return false
  const m = o.material
  if (!m || Array.isArray(m) || m.transparent || !(m.isMeshStandardMaterial || m.isMeshBasicMaterial)) return false
  if (m.vertexColors || m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return false
  if (o.renderOrder !== 0 || !o.geometry?.attributes?.position || !o.geometry.attributes.normal) return false
  // (face groups don't matter: with a single material three.js draws the whole geometry anyway)
  if (o.geometry.morphAttributes?.position) return false
  return true
}

// meshes under root, skipping DYN subtrees and anything currently hidden
function collect(root) {
  const out = []
  const walk = (o) => {
    if (!o.visible || o.userData?.dynamic || o.userData?.batched) return
    if (o !== root && eligible(o)) out.push(o)
    for (const c of o.children) walk(c)
  }
  walk(root)
  return out
}

const sig = (o) => o.matrixWorld.elements.join(',') + '#' + materialKey(o.material) + o.material.color?.getHexString()

// Flat pieces (water discs, rugs, painted spots, signs) often sit exactly on another surface. Which of the
// two shows depends on draw order, and merging would change that order, so a flat piece and anything with
// a face lying in its plane underneath it are left unmerged: they draw exactly as they always have.
const EPS = 0.002
const _v = new THREE.Vector3()
function coplanarPairs(list, others) {
  const box = (o) => {
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
    return o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)
  }
  const boxes = new Map(list.map((o) => [o, box(o)]))
  // flat pieces can be candidates or anything else drawn opaque here (animated or marked DYN ones too)
  for (const o of others) if (!boxes.has(o)) boxes.set(o, box(o))
  const flats = []
  for (const o of boxes.keys()) {
    const b = boxes.get(o), size = b.getSize(_v)
    const axis = size.x < EPS ? 'x' : size.y < EPS ? 'y' : size.z < EPS ? 'z' : null
    if (axis) flats.push([o, axis, (b.min[axis] + b.max[axis]) / 2])
  }
  const keep = new Set()
  if (!flats.length) return keep
  const pos = new THREE.Vector3()
  for (const [f, axis, plane] of flats) {
    const fb = boxes.get(f).clone().expandByScalar(EPS * 2)
    for (const o of list) {
      if (o === f || !fb.intersectsBox(boxes.get(o))) continue
      // does o have vertices on that plane, inside the flat piece's footprint?
      const a = o.geometry.attributes.position
      let hits = 0
      for (let i = 0; i < a.count && hits < 3; i++) {
        pos.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld)
        if (Math.abs(pos[axis] - plane) < EPS * 2) hits++
      }
      if (hits >= 3 || (o.geometry.type === f.geometry.type && hits > 0)) { keep.add(o); keep.add(f) }
    }
  }
  return keep
}

function attached(o, root) {
  for (let p = o; p; p = p.parent) if (p === root) return true
  return false
}

export default function StaticBatch({ children, cell = 24 }) {
  const root = useRef()
  const st = useRef({ frame: 0, cand: null, merged: [], moving: new WeakSet() })

  const undo = (m) => {
    m.parent?.remove(m); m.geometry.dispose(); m.material.dispose()
    for (const o of m.userData.originals) o.visible = true
  }
  useEffect(() => () => { st.current.merged.forEach(undo); st.current.merged = [] }, [])

  // merge one group of same-material meshes into a single mesh and hide the originals
  const build = (all, r) => {
    const list = all.filter((o) => o.visible && attached(o, r))
    if (list.length < 2) return
    r.updateWorldMatrix(true, false)
    const inv = tmpInv.copy(r.matrixWorld).invert()
    const geos = []
    for (const o of list) {
      o.updateWorldMatrix(true, false)
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
      for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name)
      const n = g.attributes.position.count
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2))
      // the mesh's own colour (linear, exactly what the shader used) becomes its vertex colour
      const col = o.material.color, ca = new Float32Array(n * 3)
      for (let k = 0; k < n; k++) { ca[k * 3] = col.r; ca[k * 3 + 1] = col.g; ca[k * 3 + 2] = col.b }
      g.setAttribute('color', new THREE.Float32BufferAttribute(ca, 3))
      g.clearGroups()
      g.applyMatrix4(tmpM.multiplyMatrices(inv, o.matrixWorld))
      geos.push(g)
    }
    const merged = mergeGeometries(geos, false)
    geos.forEach((g) => g.dispose())
    if (!merged) return
    merged.computeBoundingSphere(); merged.computeBoundingBox()
    const mat = list[0].material.clone()
    mat.color.setRGB(1, 1, 1) // white × vertex colour = each mesh's original colour
    mat.vertexColors = true
    const mesh = new THREE.Mesh(merged, mat)
    mesh.castShadow = list[0].castShadow
    mesh.receiveShadow = list[0].receiveShadow
    mesh.userData.batched = true
    mesh.userData.originals = list
    mesh.matrixAutoUpdate = false
    r.add(mesh)
    st.current.merged.push(mesh)
    // hide the originals and free their GPU copies (three.js uploads them again if they are ever shown)
    for (const o of list) { o.visible = false; o.geometry.dispose() }
  }

  useFrame(() => {
    const s = st.current, r = root.current
    if (!r) return
    s.frame++
    // a merged original was unmounted (React re-rendered that part): undo just that batch; its
    // remaining meshes show again and are merged afresh in a later round
    if (s.frame % 30 === 0) {
      s.merged = s.merged.filter((m) => {
        if (m.userData.originals.every((o) => attached(o, r))) return true
        undo(m)
        return false
      })
    }

    // a round's merges are spread over frames (a few ms each) so building never causes a hitch
    if (s.queue?.length) {
      const t0 = performance.now()
      while (s.queue.length && performance.now() - t0 < BUDGET_MS) build(s.queue.shift(), r)
      return
    }

    if (!s.cand) {
      // look for new, not yet merged meshes every so often (parts of the town mount over time)
      if (s.frame < SETTLE || s.frame % 40 !== 0) return
      r.updateWorldMatrix(true, true)
      const fresh = collect(r).filter((o) => !s.moving.has(o))
      if (fresh.length < 2) return
      s.cand = fresh
      s.snap = new Map(fresh.map((o) => [o, sig(o)]))
      s.changed = new Set()
      s.watch = 0
      return
    }
    if (++s.watch < OBSERVE) {
      for (const o of s.cand) if (!s.changed.has(o) && (sig(o) !== s.snap.get(o) || !o.visible || !attached(o, r))) s.changed.add(o)
      return
    }

    // ---- build one round ----
    for (const o of s.changed) s.moving.add(o) // animated: never considered again
    r.updateWorldMatrix(true, true)
    const opaque = []
    r.traverseVisible((o) => { if (o.isMesh && !o.isInstancedMesh && !o.userData.batched && o.material && !o.material.transparent) opaque.push(o) })
    const cands = new Set(s.cand)
    for (const o of coplanarPairs(s.cand.filter((o) => !s.changed.has(o)), opaque)) if (cands.has(o)) { s.changed.add(o); s.moving.add(o) }
    const groups = new Map()
    const box = new THREE.Box3(), c = new THREE.Vector3()
    for (const o of s.cand) {
      if (s.changed.has(o) || !attached(o, r)) continue
      // skip anything hidden since, or mirrored (its triangle winding would flip)
      let vis = true
      for (let p = o; p && p !== r; p = p.parent) if (!p.visible) { vis = false; break }
      if (!vis || o.matrixWorld.determinant() < 0) continue
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
      box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).getCenter(c)
      const key = `${materialKey(o.material)}|${o.castShadow}|${o.receiveShadow}|${Math.floor(c.x / cell)}|${Math.floor(c.z / cell)}`
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(o)
    }
    s.queue = []
    for (const list of groups.values()) {
      if (list.length < 2) s.moving.add(list[0]) // nothing to merge it with: leave it alone for good
      else s.queue.push(list)
    }
    s.cand = null; s.snap = null; s.changed = null
  })

  return <group ref={root}>{children}</group>
}
