// World layout: positions of every location, collider and interactable.
// Coordinates: x = east/west, z = north/south (-z is "up" on the minimap). Ground is y = 0.

export const BOUNDS = 66
// The island was enlarged: the original town sits in the middle, ringed by a scenic loop road
export const ISLAND_R = 77 // grass radius
export const PLAY_R = 71.5 // how far anyone can walk or ride from the centre
export const LOOP = 46 // the scenic loop road runs along x = ±LOOP and z = ±LOOP
export const LOOP_W = 5.5 // wide enough for two bicycles side by side

// keep a point on the island (square bounds + round edge)
export function clampToIsland(p) {
  const d = Math.hypot(p.x, p.z)
  if (d > PLAY_R) { p.x *= PLAY_R / d; p.z *= PLAY_R / d }
}

// --- New scenic areas around the loop ----------------------------------------
export const LAKE = { x: 4, z: -57.5, r: 6.6 }
export const CREEK = { x: 1, z: -27, w: 27, d: 2.5 } // the park creek's water
export const CREEK_BRIDGE = { x: 1, w: 2.4 } // the little wooden bridge across it
export const STREAM = { x: 4.2, w: 2.4, z1: -51, z2: -28.6 } // joins the park creek to the lake
export const LOOP_BRIDGE = { x: 4.2, z: -LOOP, len: 6, w: LOOP_W } // arched bridge where the loop crosses the stream
export const FLOWER_GARDEN = { x: 57, z: -24 }
export const HIDDEN_PATH = { x: -57, z1: -22, z2: 22 }
export const VIEWPOINT = { x: 0, z: 66.5 } // wooden deck at the south edge of the island
export const PASTEL_LANE = { x: 54, zs: [36, 26.5, 2.5, -7] } // cottages lining the east side of the loop
export const PASTEL_COTTAGES = PASTEL_LANE.zs.map((z, i) => [PASTEL_LANE.x + (i % 2) * 0.6, z, 5, 5, ['#ffd6e6', '#d9f2e6', '#fff0b8', '#dcd3fb'][i], ['#f59bbf', '#7cc9a6', '#f0b45e', '#a48ae6'][i], -Math.PI / 2])
// Bicycle-ride stops, in order (the last one is where the day ends)
export const RIDE_STOPS = [
  { id: 'lane', name: 'Pastel Lane', emoji: '🏡', x: LOOP, z: 21, r: 4.5 },
  { id: 'flowers', name: 'The Flower Garden', emoji: '🌷', x: 51.5, z: -24, r: 4.2 },
  { id: 'bridge', name: 'The Little Bridge', emoji: '🌉', x: LOOP_BRIDGE.x, z: -LOOP, r: 4 },
  { id: 'lake', name: 'Lakeside', emoji: '🦆', x: -5, z: -54, r: 4.2 },
  { id: 'hidden', name: 'The Hidden Path', emoji: '🍃', x: HIDDEN_PATH.x, z: 0, r: 4.2 },
  { id: 'viewpoint', name: 'Sunset Viewpoint', emoji: '🌅', x: VIEWPOINT.x, z: VIEWPOINT.z - 2, r: 4.5 },
]
// where the bicycles appear (on the lawn beside the ice cream bench, facing up the street)
export const BIKE_SPAWN = { ifra: { x: 20.2, z: 0.2 }, hamza: { x: 21.8, z: 0.2 }, facing: Math.PI }

export const SPAWN = { x: -20, z: 24, facing: Math.PI, yaw: Math.PI }
export const SECRET_SPAWN = { x: 0, z: 3, facing: Math.PI, yaw: 0 }
// The bunny waits beside the flowers just outside Ifra's front door, looking at the door
export const BUNNY_HOME = { x: -17.3, z: 18.2, facing: Math.atan2(-20 + 17.3, 21 - 18.2) }
export const BUNNY_INTERACT = { id: 'bunny', kind: 'bunny', r: 1.7, label: 'Play with the bunny' }

// --- Shopping Day: Hamza, the shoe store and the ice cream kiosk -------------
export const HAMZA_SPOT = { x: 24.9, z: 4.2, facing: -2.3 } // at the Shopping Street entrance
export const SHOP_SIGN = { x: 30.6, z: 6.8, rot: -0.75 } // across the street entrance from Hamza
export const HAMZA_INTERACT = { id: 'hamza', kind: 'hamza', r: 2, label: 'Talk to Hamza' }
export const RIDE_PHOTO_INTERACT = { id: 'ridephoto', kind: 'ridephoto', r: 99, label: 'Stop for a photo 📸' }
export const SHOE_STORE = { x: 34.5, z: -30.25, w: 4.5, d: 4.5 } // at the north end of the street, front faces -x
export const ICECREAM_KIOSK = { x: 18, z: 5.5, w: 4, d: 4 } // counter faces +x
export const ICECREAM_BENCH = { x: 18, z: 2.3 } // faces south, kiosk behind it
// where the two of them sit (facing south, -z)
export const BENCH_SEATS = { ifra: { x: 17.5, z: 2.22 }, hamza: { x: 18.5, z: 2.22 }, facing: Math.PI }
export const SHOE_KEEPER = { x: 31.2, z: -29.6 }
export const ICE_KEEPER = { x: 20.75, z: 5.0 }

// --- Location regions (for "current location" + discovery) -------------------
export const REGIONS = [
  { id: 'bedroom', minX: -25.5, maxX: -14.5, minZ: 19.6, maxZ: 28.5 },
  { id: 'cafe', minX: 14, maxX: 26, minZ: 14, maxZ: 28.5 },
  { id: 'shops', minX: 15.5, maxX: 39, minZ: -36, maxZ: 8 },
  { id: 'secret', minX: -37, maxX: -15.5, minZ: -37, maxZ: -15 },
  { id: 'park', minX: -12.5, maxX: 15, minZ: -29, maxZ: 7 },
]

// Interior rooms where the camera gently swings to look through the open side
export const INTERIORS = [
  { minX: -25, maxX: -15, minZ: 20, maxZ: 28, yaw: Math.PI },
  { minX: 15, maxX: 25, minZ: 20, maxZ: 28, yaw: Math.PI },
]

// Minimap markers
export const MAP_MARKERS = [
  { id: 'bedroom', x: -20, z: 24 },
  { id: 'cafe', x: 20, z: 24 },
  { id: 'park', x: 1, z: -10 },
  { id: 'shops', x: 32, z: -11 },
  { id: 'secret', x: -29, z: -26 },
]

// --- Roads & paths (purely visual + used to keep flowers off them) ----------
export const ROADS = [
  { x: 0, z: 12, w: 2 * LOOP, d: 5.2, kind: 'road' }, // main east-west road (now reaches the loop)
  { x: -14, z: -17, w: 4, d: 58, kind: 'road' }, // west road (now reaches the loop)
  { x: 26.5, z: -17, w: 6, d: 58, kind: 'street' }, // shopping street (wider, reaches the loop)
  { x: -20, z: 17, w: 3.6, d: 6, kind: 'path' }, // bedroom path
  { x: 20, z: 17, w: 3.6, d: 6, kind: 'path' }, // cafe path
  { x: 1, z: -8.5, w: 3.2, d: 37, kind: 'path' }, // park north-south
  { x: 5, z: -8, w: 38, d: 3.2, kind: 'path' }, // park east-west
  { x: -16.5, z: -26, w: 4, d: 2.6, kind: 'path' }, // to secret gate
  { x: 0, z: 22, w: 3, d: 6, kind: 'path' }, // town hall
  // scenic loop around the town
  { x: 0, z: -LOOP, w: 2 * LOOP + LOOP_W, d: LOOP_W, kind: 'loop' },
  { x: 0, z: LOOP, w: 2 * LOOP + LOOP_W, d: LOOP_W, kind: 'loop' },
  { x: LOOP, z: 0, w: LOOP_W, d: 2 * LOOP - LOOP_W, kind: 'loop' },
  { x: -LOOP, z: 0, w: LOOP_W, d: 2 * LOOP - LOOP_W, kind: 'loop' },
  // branches off the loop
  { x: FLOWER_GARDEN.x - 4.5, z: FLOWER_GARDEN.z, w: 9, d: 3.2, kind: 'path' }, // into the flower garden
  { x: -51.5, z: HIDDEN_PATH.z1, w: 7.5, d: 4.4, kind: 'path' }, // hidden path entrances
  { x: -51.5, z: HIDDEN_PATH.z2, w: 7.5, d: 4.4, kind: 'path' },
  { x: HIDDEN_PATH.x, z: 0, w: 4.4, d: HIDDEN_PATH.z2 - HIDDEN_PATH.z1 + 4.4, kind: 'path' }, // the hidden path
  { x: 0, z: (LOOP + VIEWPOINT.z) / 2 - 1.5, w: 3.6, d: VIEWPOINT.z - LOOP - 5, kind: 'path' }, // to the viewpoint
  { x: -2, z: -51.5, w: 3.2, d: 6, kind: 'path' }, // down to the lakeside
]

// --- Colliders --------------------------------------------------------------
const box = (minX, maxX, minZ, maxZ, h = 3, extra = {}) => ({ type: 'box', minX, maxX, minZ, maxZ, h, ...extra })
const circle = (x, z, r, h = 3, extra = {}) => ({ type: 'circle', x, z, r, h, ...extra })

// Open-front room: back wall (south), side walls, low front railing with entrance gap
function roomWalls(minX, maxX, minZ, maxZ, gapMin, gapMax) {
  const t = 0.3
  return [
    box(minX - t, maxX + t, maxZ, maxZ + t, 3.4), // back wall
    box(minX - t, minX, minZ - t, maxZ + t, 3.4), // west
    box(maxX, maxX + t, minZ - t, maxZ + t, 3.4), // east
    box(minX - t, gapMin, minZ - t, minZ, 0.7), // railing left
    box(gapMax, maxX + t, minZ - t, minZ, 0.7), // railing right
  ]
}

export const TREES = [
  // park
  [-10, -12, 'round', '#9be3c4'], [12, -2, 'cherry', '#f6b5cf'], [-11, -23.5, 'round', '#a7dcb5'],
  [13, -20, 'pine', '#86cfa6'], [-3, -23.5, 'cherry', '#f9c4d9'], [8.5, -12, 'round', '#b8e6c9'],
  [-9.5, 2, 'cherry', '#f3a8c8'], [11, 4, 'lav', '#d3c2f5'], [-6, -9, 'lav', '#cbb9f2'], [6, -26.5, 'round', '#9fdcbc'],
  [-11.6, -0.6, 'round', '#a2dfbf'],
  // town
  [-28, 8, 'round', '#9fdcbc'], [-8, 16, 'cherry', '#f6b5cf'], [8, 16, 'cherry', '#f6b5cf'], [30, 16, 'round', '#b0e3c8'],
  [-36, 15, 'pine', '#8fd1ab'], [36, 15, 'pine', '#8fd1ab'], [-20, 4, 'lav', '#d3c2f5'], [-24, -8, 'round', '#a7dcb5'],
  [-6, -33, 'pine', '#86cfa6'], [10, -33, 'round', '#9be3c4'], [21, -31, 'cherry', '#f9c4d9'], [37, -13, 'pine', '#8fd1ab'],
  [-2, 31, 'round', '#a7dcb5'], [10, 31, 'lav', '#d3c2f5'], [-10, 31, 'cherry', '#f6b5cf'], [30, 31, 'round', '#9fdcbc'],
  [-32, 31, 'lav', '#cbb9f2'], [-28, -2, 'cherry', '#f3a8c8'], [17, -16, 'round', '#b8e6c9'], [-20, -34, 'pine', '#86cfa6'],
  [36, 4, 'cherry', '#f9c4d9'], [-37, -10, 'round', '#9be3c4'], null /* removed: it hid the ice cream shop */, [-6, 26, 'pine', '#8fd1ab'],
  [7, 26, 'round', '#9fdcbc'], [-28, 28.5, 'round', '#b0e3c8'], [28, 28.5, 'cherry', '#f6b5cf'],
]

// Decorative houses around town: [x, z, w, d, wallColor, roofColor, rotation]
export const HOUSES = [
  [-33, 22, 6, 6, '#bfe0f7', '#8fa8e8', 0],
  [0, 24, 8, 6, '#e3d6fb', '#a48ae6', 0],
  [33, 22, 6, 6, '#c9f0de', '#7cc9a6', 0],
  [-32, 2, 6, 6, '#fff0b8', '#f0a868', Math.PI / 2],
]

export const BENCHES = [
  [-2.6, -4.1, 0], // [x, z, rotationY]
  [6.3, -11.3, Math.PI],
  [-2.6, -11.9, Math.PI],
]

export const LAMPS = [-34, -24, -9, 6, 14, 32].flatMap((x) => [[x, 8.8], [x, 15.2]])
  .concat([[-16.5, -4], [-16.5, -18], [23.2, -18], [23.2, -4], [30, -24.5], [4, -1.5], [-2, -14]])
  // along the outside of the scenic loop
  .concat([-36, -18, 18, 36].flatMap((v) => [[v, -LOOP - 3.4], [v, LOOP + 3.4], [LOOP + 3.4, v + (v === 18 ? -5 : 0)], [-LOOP - 3.4, v]]))
  // pastel lane, hidden path lanterns, viewpoint
  .concat([[LOOP + 3.4, 31], [LOOP + 3.4, 7.5], [-2.6, 56], [2.6, 56]])

// Benches in the new areas: [x, z, rotationY, y]
export const SCENIC_BENCHES = [
  [FLOWER_GARDEN.x + 3.5, FLOWER_GARDEN.z - 7.4, 0], [FLOWER_GARDEN.x + 3.5, FLOWER_GARDEN.z + 7.4, Math.PI],
  [LAKE.x - LAKE.r - 2.4, LAKE.z + 3.4, Math.PI / 2],
  [HIDDEN_PATH.x - 1.6, 6, Math.PI / 2],
  [VIEWPOINT.x - 3.6, VIEWPOINT.z + 3.3, Math.PI, 0.24],
  [-LOOP - 4.2, -30, Math.PI / 2], [LOOP + 4.2, -36, -Math.PI / 2], [-28, LOOP + 4.2, Math.PI],
  [28, -LOOP - 4.2, 0], [-30, -LOOP - 4.2, 0], [30, LOOP + 4.2, Math.PI],
]

// Extra trees in the new open land: small groves with clear space between them
export const SCENIC_TREES = [
  // hidden path tunnel (both sides)
  ...Array.from({ length: 13 }).flatMap((_, i) => {
    const z = HIDDEN_PATH.z1 + 1 + i * 3.35
    const t = [['cherry', '#f6b5cf'], ['lav', '#d3c2f5'], ['cherry', '#f9c4d9']][i % 3]
    return [[HIDDEN_PATH.x - 3.6, z, ...t], [HIDDEN_PATH.x + 3.6, z + 1.6, ...t]]
  }).filter(([, z]) => Math.abs(z - HIDDEN_PATH.z1) > 3.2 && Math.abs(z - HIDDEN_PATH.z2) > 3.2),
  // groves in the meadows between the town and the loop / island edge
  [-42, 30, 'round', '#a7dcb5'], [-40, -6, 'pine', '#8fd1ab'], [40, 30, 'cherry', '#f6b5cf'], [41, -30, 'round', '#9fdcbc'],
  [-30, 40, 'lav', '#d3c2f5'], [24, 40, 'round', '#b8e6c9'], [-24, -42, 'pine', '#86cfa6'], [16, -40, 'cherry', '#f9c4d9'],
  [-52, -40, 'round', '#a7dcb5'], [-56, 34, 'pine', '#8fd1ab'], [52, 44, 'round', '#9be3c4'], [-22, 56, 'cherry', '#f3a8c8'],
  [22, 56, 'lav', '#cbb9f2'], [-36, 54, 'round', '#b0e3c8'], [34, 54, 'pine', '#8fd1ab'], [-30, -56, 'lav', '#d3c2f5'],
  [24, -58, 'round', '#9fdcbc'], [16, -54, 'pine', '#86cfa6'], [-16, -60, 'cherry', '#f6b5cf'], [62, 10, 'round', '#a2dfbf'],
  [61, -40, 'pine', '#8fd1ab'], [-62, -32, 'round', '#9be3c4'], [-63, 30, 'cherry', '#f9c4d9'], [42, 58, 'cherry', '#f6b5cf'],
]

export const COLLIDERS_TOWN = [
  // the player's bedroom
  ...roomWalls(-25, -15, 20, 28, -22, -18),
  box(-24.9, -22.6, 24.8, 28, 0.8), // bed
  box(-22.5, -21.7, 27.2, 28, 0.7), // nightstand
  box(-17.4, -15.2, 27.1, 28, 2.4), // wardrobe
  box(-15.4, -15, 24, 25, 2), // mirror
  box(-15.9, -15, 21.2, 22.8, 0.9), // dressing table
  box(-25, -24.3, 21, 23, 2.2), // bookshelf
  circle(-24.4, 20.6, 0.35, 1), // plant
  // Cafe
  ...roomWalls(15, 25, 20, 28, 18, 22),
  box(17, 23, 25, 25.9, 1.1), // counter
  box(16, 24, 27.3, 28, 1), // back counter
  circle(16.9, 22.2, 0.7, 1), circle(23.1, 22.2, 0.7, 1),
  circle(16.5, 16.8, 0.75, 1), circle(23.5, 16.8, 0.75, 1), // outdoor tables
  // Decorative houses
  ...HOUSES.map(([x, z, w, d, , , rot]) => {
    const [hw, hd] = rot ? [d / 2, w / 2] : [w / 2, d / 2]
    return box(x - hw, x + hw, z - hd, z + hd, 5)
  }),
  // Park
  circle(1, -8, 2.5, 1.2), // fountain
  circle(-6, -18, 3.8, 0.2), // pond
  // park creek: the water either side of the little wooden bridge (x -0.2 … 2.2) can't be walked or ridden on
  box(CREEK.x - CREEK.w / 2, CREEK_BRIDGE.x - CREEK_BRIDGE.w / 2, CREEK.z - CREEK.d / 2, CREEK.z + CREEK.d / 2, 0.2, { water: true }),
  box(CREEK_BRIDGE.x + CREEK_BRIDGE.w / 2, CREEK.x + CREEK.w / 2, CREEK.z - CREEK.d / 2, CREEK.z + CREEK.d / 2, 0.2, { water: true }),
  ...BENCHES.map(([x, z]) => box(x - 1, x + 1, z - 0.32, z + 0.32, 0.8)),
  // Shops
  box(31, 37, -22, -16, 5), box(31, 37, -14, -8, 5), box(31, 37, -6, 0, 5),
  circle(SHOP_SIGN.x, SHOP_SIGN.z, 0.2, 2.2), // Shopping Street sign post
  circle(23.2, -10, 1, 2.5), // flower stall (full height incl. roof)
  circle(22.6, -20.5, 0.45, 1), // barrel
  // Shoe store + ice cream kiosk (Shopping Day)
  box(SHOE_STORE.x - SHOE_STORE.w / 2, SHOE_STORE.x + SHOE_STORE.w / 2, SHOE_STORE.z - SHOE_STORE.d / 2, SHOE_STORE.z + SHOE_STORE.d / 2, 5),
  box(SHOE_STORE.x - SHOE_STORE.w / 2 - 0.75, SHOE_STORE.x - SHOE_STORE.w / 2, SHOE_STORE.z - 2.25, SHOE_STORE.z - 1.65, 1), // shoe-box stall
  box(ICECREAM_KIOSK.x - ICECREAM_KIOSK.w / 2, ICECREAM_KIOSK.x + ICECREAM_KIOSK.w / 2, ICECREAM_KIOSK.z - ICECREAM_KIOSK.d / 2, ICECREAM_KIOSK.z + ICECREAM_KIOSK.d / 2, 4.5),
  box(ICECREAM_BENCH.x - 1, ICECREAM_BENCH.x + 1, ICECREAM_BENCH.z - 0.2, ICECREAM_BENCH.z + 0.42, 0.9),
  circle(ICECREAM_BENCH.x + 1.65, ICECREAM_BENCH.z - 0.2, 0.42, 1), // little round table
  circle(SHOE_KEEPER.x, SHOE_KEEPER.z, 0.45, 2), circle(ICE_KEEPER.x, ICE_KEEPER.z, 0.45, 2),
  // Secret house fence + house
  box(-36, -18, -36.2, -35.8, 1.2),
  box(-36, -18, -16.2, -15.8, 1.2),
  box(-36.2, -35.8, -36, -16, 1.2),
  box(-18.2, -17.8, -36, -27, 1.2),
  box(-18.2, -17.8, -25, -16, 1.2),
  box(-18.2, -17.8, -27, -25, 1.2, { cond: 'locked' }), // the gate
  box(-33, -25, -31, -21, 6), // the house
  // NPCs + shop stalls
  circle(-4, 15.6, 0.45, 2), circle(7, -20, 0.45, 2), circle(-9, 7, 0.4, 2),
  ...[-19, -11, -3].flatMap((z) => [circle(29.4, z - 0.9, 0.45, 2), box(29.2, 30.2, z - 0.2, z + 0.8, 1.1)]),
  // Trees
  ...TREES.filter(Boolean).map(([x, z]) => circle(x, z, 0.6, 4)),
  ...SCENIC_TREES.map(([x, z]) => circle(x, z, 0.6, 4)),
  ...SCENIC_BENCHES.map(([x, z, r]) => (Math.abs(Math.sin(r)) > 0.5 ? box(x - 0.32, x + 0.32, z - 1, z + 1, 0.8) : box(x - 1, x + 1, z - 0.32, z + 0.32, 0.8))),
  // --- expansion: pastel lane cottages, lake, bridge rails, flower garden, viewpoint deck ---
  ...PASTEL_COTTAGES.map(([x, z, w, d]) => box(x - d / 2, x + d / 2, z - w / 2, z + w / 2, 5)),
  circle(LAKE.x, LAKE.z, LAKE.r, 0.3), // the whole lake: characters and bikes stop at the water's edge
  box(LOOP_BRIDGE.x - LOOP_BRIDGE.len / 2, LOOP_BRIDGE.x + LOOP_BRIDGE.len / 2, -LOOP - LOOP_W / 2 - 0.25, -LOOP - LOOP_W / 2, 1),
  box(LOOP_BRIDGE.x - LOOP_BRIDGE.len / 2, LOOP_BRIDGE.x + LOOP_BRIDGE.len / 2, -LOOP + LOOP_W / 2, -LOOP + LOOP_W / 2 + 0.25, 1),
  // the stream itself is shallow (like the park creek); its banks are only walkable at the ends
  ...[[-43.1, -28.6], [-51, -48.9]].map(([minZ, maxZ]) => box(STREAM.x - STREAM.w / 2, STREAM.x + STREAM.w / 2, minZ, maxZ, 0.2)),
  circle(FLOWER_GARDEN.x + 3.5, FLOWER_GARDEN.z, 1.3, 2.6), // gazebo fountain
  ...[-1, 1].flatMap((s) => [circle(FLOWER_GARDEN.x - 1.2, FLOWER_GARDEN.z + s * 1.9, 0.18, 2.6)]), // arch posts
  ...[[-6, -4.5], [-6, 4.5], [6, -4.5], [6, 4.5]].map(([dx, dz]) => box(FLOWER_GARDEN.x + dx - 1.7, FLOWER_GARDEN.x + dx + 1.7, FLOWER_GARDEN.z + dz - 1.1, FLOWER_GARDEN.z + dz + 1.1, 0.6)), // raised beds
  box(VIEWPOINT.x - 6.2, VIEWPOINT.x + 6.2, VIEWPOINT.z + 4.6, VIEWPOINT.z + 5, 1.1), // deck railing (front)
  box(VIEWPOINT.x - 6.4, VIEWPOINT.x - 6, VIEWPOINT.z - 2.5, VIEWPOINT.z + 5, 1.1), // deck railing (sides)
  box(VIEWPOINT.x + 6, VIEWPOINT.x + 6.4, VIEWPOINT.z - 2.5, VIEWPOINT.z + 5, 1.1),
  // Lamps
  ...LAMPS.map(([x, z]) => circle(x, z, 0.22, 3)),
]

export const COLLIDERS_SECRET = [
  box(-7.3, 7.3, -7.3, -7, 4), // back
  box(-7.3, -7, -7.3, 5.3, 4),
  box(7, 7.3, -7.3, 5.3, 4),
  box(-7.3, 7.3, 5, 5.3, 0.8), // front railing (closed)
  circle(0, -2.5, 1.3, 1), // gift table
  circle(-5.6, -5.6, 0.6, 1), circle(5.6, -5.6, 0.6, 1),
]

// --- Interactables -----------------------------------------------------------
// kind: line (inner voice), npc, egg, barista, shop, gate, door
export const INTERACTABLES_TOWN = [
  // Bedroom
  { id: 'bed', kind: 'line', x: -22.2, z: 26, r: 1.7, label: 'Bed' },
  { id: 'phone', kind: 'line', x: -22.1, z: 26.9, r: 1.1, label: 'Phone' },
  { id: 'window', kind: 'line', x: -19.5, z: 27.1, r: 1.4, label: 'Window' },
  { id: 'wardrobe', kind: 'line', x: -16.3, z: 26.4, r: 1.4, label: 'Wardrobe' },
  { id: 'mirror', kind: 'line', x: -15.9, z: 24.5, r: 1.3, label: 'Mirror' },
  { id: 'dresser', kind: 'line', x: -16.4, z: 22, r: 1.2, label: 'Dressing Table' },
  { id: 'bookshelf', kind: 'line', x: -23.8, z: 22, r: 1.3, label: 'Bookshelf' },
  { id: 'plant', kind: 'line', x: -24.1, z: 21.1, r: 0.9, label: 'Plant' },
  { id: 'bedroomButton', kind: 'egg', x: -24.6, z: 24.1, r: 0.9, label: 'Tiny button?' },
  // Cafe
  { id: 'barista', kind: 'barista', x: 20, z: 24.2, r: 1.9, label: 'Order a drink' },
  { id: 'cafeMug', kind: 'egg', x: 24.4, z: 23.4, r: 1.2, label: 'A lonely mug' },
  // NPCs
  { id: 'mayor', kind: 'npc', x: -4, z: 15.6, r: 1.8, label: 'Talk' },
  { id: 'gardener', kind: 'npc', x: 7, z: -20, r: 1.8, label: 'Talk' },
  { id: 'kid', kind: 'npc', x: -9, z: 7, r: 1.7, label: 'Talk' },
  // Shops (keepers stand outside their stores)
  { id: 'clothing', kind: 'shop', x: 28.6, z: -19.6, r: 2.2, label: 'Pastel Threads' },
  { id: 'accessories', kind: 'shop', x: 28.6, z: -11.6, r: 2.2, label: 'Bows & Bobs' },
  { id: 'gifts', kind: 'shop', x: 28.6, z: -3.6, r: 2.2, label: 'Tiny Treasures' },
  { id: 'shoes', kind: 'shop', x: SHOE_KEEPER.x - 0.6, z: SHOE_KEEPER.z - 0.4, r: 2.1, label: 'Tiptoe Shoes' },
  { id: 'icecream', kind: 'shop', x: ICE_KEEPER.x + 0.6, z: ICE_KEEPER.z - 0.2, r: 2.0, label: 'Scoops & Smiles' },
  // Easter eggs
  { id: 'treeSign', kind: 'egg', x: -11.2, z: -25, r: 1.2, label: 'A sign?' },
  { id: 'tinyNpc', kind: 'egg', x: 22.2, z: -21.6, r: 1.6, label: 'Something rustles…' },
  { id: 'parkSign', kind: 'egg', x: -12, z: 5, r: 1.2, label: 'A suspicious sign' },
  { id: 'duck', kind: 'egg', x: -5, z: -15.2, r: 1.8, label: 'Rubber duck' },
  { id: 'bench', kind: 'egg', x: 6.3, z: -10.4, r: 1.3, label: 'Sit on bench' },
  // Secret house
  { id: 'gate', kind: 'gate', x: -16.8, z: -26, r: 2, label: 'Locked gate' },
  { id: 'door', kind: 'door', x: -24.2, z: -26, r: 1.6, label: 'Enter the Secret House' },
]

export const INTERACTABLES_SECRET = [
  { id: 'gift', kind: 'gift', x: 0, z: -1, r: 2.4, label: 'Open your gift' },
]

// --- Wishing Garden (a separate little scene, reached after the letter) -----
export const GARDEN_SPAWN = { x: 0, z: 7.5, facing: Math.PI, yaw: 0 }
export const GARDEN_RADIUS = 12
export const GARDEN_TREE = { x: 0, z: -4.5 }
export const GARDEN_POND = { x: -6.2, z: 1.6, r: 2.6 }
// The three wish orbs, in an arc in front of the wishing tree
export const WISH_SPOTS = [
  { x: -3.4, z: -1.4 },
  { x: 0, z: -0.4 },
  { x: 3.4, z: -1.4 },
]

export const COLLIDERS_GARDEN = [
  // hedge ring that keeps her inside the garden
  ...Array.from({ length: 40 }).map((_, i) => {
    const a = (i / 40) * Math.PI * 2
    return circle(Math.cos(a) * (GARDEN_RADIUS + 0.9), Math.sin(a) * (GARDEN_RADIUS + 0.9), 1.25, 1.6)
  }),
  circle(GARDEN_TREE.x, GARDEN_TREE.z, 1.1, 5), // wishing tree trunk
  circle(GARDEN_POND.x, GARDEN_POND.z, GARDEN_POND.r - 0.3, 0.3), // pond
  ...WISH_SPOTS.map((p) => circle(p.x, p.z, 0.45, 1.2)), // orb pedestals
]

export const INTERACTABLES_GARDEN = [
  ...WISH_SPOTS.map((p, i) => ({ id: `wish${i}`, kind: 'wish', index: i, x: p.x, z: p.z, r: 1.7, label: `Wish ${i + 1}` })),
  { id: 'wishPond', kind: 'wish', index: 3, x: GARDEN_POND.x + 2.2, z: GARDEN_POND.z + 1.4, r: 1.6, label: 'Wishing pond' },
]

// --- Collectibles ------------------------------------------------------------
export const HEART_SPOTS = [
  { x: 10.5, z: -14.5 }, // between hedges by the round tree
  { x: -10.4, z: -3.2 }, // behind the picnic tree
  // by the creek, near the bridge: on the bank, since the water itself is off limits (decor keeps
  // using its old spot so the scattered flowers and grass stay exactly where they were)
  { x: 9, z: -25.1, decor: { x: 9, z: -27.4 } },
]

export const KEY_SPOTS = [
  { x: -20, z: 29.6 }, // behind the player's house
  { x: -10.8, z: -20.6 }, // flowers by the pond
  { x: 34, z: -15 }, // alley between shops
]

// Height of the walkable ground (the arched bridge over the creek)
export function groundHeight(x, z) {
  // the arched bridge where the loop road crosses the stream (arches along x)
  if (Math.abs(x - LOOP_BRIDGE.x) < LOOP_BRIDGE.len / 2 && Math.abs(z - LOOP_BRIDGE.z) < LOOP_BRIDGE.w / 2) {
    const k = (x - LOOP_BRIDGE.x + LOOP_BRIDGE.len / 2) / LOOP_BRIDGE.len
    return Math.sin(k * Math.PI) * 0.45 + 0.06
  }
  // the viewpoint deck (with a gentle ramp up from the path)
  if (Math.abs(x - VIEWPOINT.x) < 6.2 && z > VIEWPOINT.z - 2.6 && z < VIEWPOINT.z + 5) {
    return 0.24 * Math.min(1, (z - (VIEWPOINT.z - 2.6)) / 1.2)
  }
  if (Math.abs(x - 1) < 1.25 && Math.abs(z + 27) < 2.2) {
    const k = (z + 27 + 2.2) / 4.4
    return Math.sin(k * Math.PI) * 0.55 + 0.08
  }
  return 0
}

export function regionAt(x, z) {
  for (const r of REGIONS) if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) return r.id
  return 'town'
}

export function interiorAt(x, z) {
  return INTERIORS.find((r) => x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) || null
}

// Is a point free for decoration (not on roads, buildings or water)?
export function isFree(x, z, pad = 0.6) {
  if (Math.hypot(x, z) > ISLAND_R - 4) return false
  for (const r of ROADS) if (Math.abs(x - r.x) < r.w / 2 + pad && Math.abs(z - r.z) < r.d / 2 + pad) return false
  for (const c of COLLIDERS_TOWN) {
    if (c.water) continue // water is excluded below, exactly as before
    if (c.type === 'box' && x > c.minX - pad && x < c.maxX + pad && z > c.minZ - pad && z < c.maxZ + pad) return false
    if (c.type === 'circle' && (x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + pad) ** 2) return false
  }
  for (const r of INTERIORS) if (x > r.minX - 0.6 && x < r.maxX + 0.6 && z > r.minZ - 0.6 && z < r.maxZ + 0.6) return false
  if (z > -28.5 && z < -25.5 && x > -12.5 && x < 14.5) return false // creek
  if (Math.abs(x - STREAM.x) < STREAM.w / 2 + pad && z > STREAM.z1 && z < STREAM.z2) return false // stream
  if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 0.8 + pad) return false // lake
  if (Math.abs(x - VIEWPOINT.x) < 7 && z > VIEWPOINT.z - 3 && z < VIEWPOINT.z + 6) return false // viewpoint deck
  for (const s of [...HEART_SPOTS, ...KEY_SPOTS].map((p) => p.decor || p)) if ((x - s.x) ** 2 + (z - s.z) ** 2 < 0.8) return false
  return true
}

// deterministic random
export function rng(seed = 1) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

// --- Per-scene lookups (town | secret | garden) ------------------------------
export const SCENE_COLLIDERS = { town: COLLIDERS_TOWN, secret: COLLIDERS_SECRET, garden: COLLIDERS_GARDEN }
export const SCENE_INTERACTABLES = { town: INTERACTABLES_TOWN, secret: INTERACTABLES_SECRET, garden: INTERACTABLES_GARDEN }
