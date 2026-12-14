import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Html, OrbitControls } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import Scene2D from './Scene2D'
import { publicUrl } from '../lib/publicUrl'

export type ZoneId = 'gerbang' | 'kalender' | 'perpustakaan' | 'observatorium' | 'ai' | 'pusat'
export type SceneMode = '3d' | '2d'
type LandmarkKind = 'gate' | 'calendar' | 'library' | 'observatory' | 'ai' | 'wisdom'

const ZONES: { id: ZoneId; kind: LandmarkKind; nama: string; pos: [number, number, number]; warna: string; ikon: string }[] = [
  { id: 'gerbang', kind: 'gate', nama: 'Gerbang Nusantara', pos: [0, .2, -7], warna: '#D7AC62', ikon: '🏛️' },
  { id: 'kalender', kind: 'calendar', nama: 'Taman Sangkala', pos: [0, .2, 7], warna: '#E8C766', ikon: '📅' },
  { id: 'perpustakaan', kind: 'library', nama: 'Perpustakaan Leluhur', pos: [-8, .2, 1], warna: '#C99364', ikon: '📜' },
  { id: 'observatorium', kind: 'observatory', nama: 'Observatorium Sangkala', pos: [8, .2, 1], warna: '#7DD3C8', ikon: '🔭' },
  { id: 'ai', kind: 'ai', nama: 'Ruang AI Companion', pos: [-5, .2, 7], warna: '#C4B5FD', ikon: '✨' },
  { id: 'pusat', kind: 'wisdom', nama: 'Pusat Kebijaksanaan', pos: [5, .2, 7], warna: '#F5EFE0', ikon: '🧭' },
]

function makeWeatheredStoneTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const context = canvas.getContext('2d')
  if (!context) return new THREE.Texture()
  const base = context.createLinearGradient(0, 0, 512, 512)
  base.addColorStop(0, '#b1a48f')
  base.addColorStop(.48, '#938875')
  base.addColorStop(1, '#766e61')
  context.fillStyle = base
  context.fillRect(0, 0, 512, 512)
  let seed = 36107
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
  // Layer fine mineral grain over broad, softly weathered stone variation.
  for (let i = 0; i < 2800; i++) {
    const shade = Math.floor(65 + random() * 175)
    const alpha = .018 + random() * .065
    context.fillStyle = `rgba(${shade},${shade - 3},${shade - 11},${alpha})`
    const size = .35 + random() * 1.55
    context.fillRect(random() * 512, random() * 512, size, size)
  }
  for (let i = 0; i < 34; i++) {
    const y = random() * 512
    context.strokeStyle = `rgba(54,47,39,${.025 + random() * .045})`
    context.lineWidth = .4 + random() * 1.1
    context.beginPath()
    context.moveTo(0, y)
    context.bezierCurveTo(145, y - 8 + random() * 16, 360, y - 6 + random() * 12, 512, y - 3 + random() * 9)
    context.stroke()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

function makeWaterRippleTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const context = canvas.getContext('2d')
  if (!context) return new THREE.Texture()
  context.fillStyle = '#808080'
  context.fillRect(0, 0, 256, 256)
  let seed = 9817
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
  for (let i = 0; i < 120; i++) {
    const x = random() * 256
    const y = random() * 256
    const length = 7 + random() * 35
    context.strokeStyle = random() > .5 ? 'rgba(225,225,225,.36)' : 'rgba(35,35,35,.3)'
    context.lineWidth = .5 + random() * 1.3
    context.beginPath()
    context.moveTo(x, y)
    context.quadraticCurveTo(x + length * .5, y - 2 + random() * 4, x + length, y - 1 + random() * 2)
    context.stroke()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(28, 28)
  texture.anisotropy = 4
  return texture
}

function getTerrainHeight(x: number, z: number) {
  const hillA = Math.exp(-((x + 1.2) ** 2 / 36 + (z + 1.5) ** 2 / 23)) * 1.35
  const hillB = Math.exp(-((x - 8) ** 2 / 30 + (z + 7) ** 2 / 28)) * .95
  const broadRidge = .22 * Math.sin(x * .32) * Math.cos(z * .24)
  const surfaceVariation = .045 * Math.sin(x * 1.17 + z * .63) * Math.cos(z * 1.41 - x * .38)
    + .018 * Math.sin(x * 3.2 + z * 1.8) * Math.cos(z * 2.7)
  return .08 + hillA + hillB + broadRidge + surfaceVariation
}

function makeIslandGeometry() {
  const segments = 160
  const rings = 46
  const radius = 17
  const positions: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  const sand = new THREE.Color('#8f7860')
  const grass = new THREE.Color('#344a3b')
  const highGrass = new THREE.Color('#263a31')
  const rock = new THREE.Color('#5f5c55')
  for (let ring = 0; ring <= rings; ring++) {
    const r = ring / rings
    for (let i = 0; i < segments; i++) {
      const angle = i / segments * Math.PI * 2
      const edgeWave = 1 + .018 * Math.sin(angle * 7) + .012 * Math.cos(angle * 11)
      const rr = r * radius * edgeWave
      const x = Math.cos(angle) * rr
      const z = Math.sin(angle) * rr
      const edgeLift = r > .82 ? .16 * Math.sin((r - .82) / .18 * Math.PI) : 0
      const y = getTerrainHeight(x, z) + edgeLift
      positions.push(x, y, z)
      const color = r > .90 ? rock : r > .82 ? sand : r > .69 ? grass.clone().lerp(sand, (r - .69) / .13) : grass.clone().lerp(highGrass, Math.min(.7, Math.max(0, y - .1) * .38))
      const patch = Math.sin(x * .51 + Math.cos(z * .32)) * Math.cos(z * .43 - x * .21)
      const fineGrain = Math.sin(x * 2.8 + z * 1.9) * Math.cos(z * 3.1 - x * .7)
      const variation = .84 + .20 * (patch * .5 + .5) + .045 * fineGrain
      color.multiplyScalar(variation)
      colors.push(color.r, color.g, color.b)
    }
  }
  for (let ring = 0; ring < rings; ring++) {
    for (let i = 0; i < segments; i++) {
      const next = (i + 1) % segments
      const a = ring * segments + i
      const b = ring * segments + next
      const c = (ring + 1) * segments + i
      const d = (ring + 1) * segments + next
      indices.push(a, b, c, b, d, c)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function PhotographicHorizon({ night }: { night: boolean }) {
  const [day, dusk] = useLoader(THREE.TextureLoader, [publicUrl('assets/nusantara-panorama.jpg'), publicUrl('assets/nusantara-panorama-night.jpg')])
  const { scene } = useThree()
  useEffect(() => {
    for (const texture of [day, dusk]) {
      texture.mapping = THREE.EquirectangularReflectionMapping
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = 4
    }
    const texture = night ? dusk : day
    scene.background = texture
    scene.environment = texture
    scene.backgroundIntensity = night ? .62 : .88
    scene.environmentIntensity = night ? .48 : .72
    return () => {
      scene.background = null
      scene.environment = null
    }
  }, [day, dusk, night, scene])
  return null
}

function IslandTerrain() {
  const geometry = useMemo(makeIslandGeometry, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <>
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial vertexColors roughness={.94} metalness={.01} />
    </mesh>
    <group position={[0, .03, 0]}>
      <mesh position={[0, .04, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[15.1, 16.3, 96]} /><meshStandardMaterial color="#c0a477" roughness={1} side={THREE.DoubleSide} /></mesh>
    </group>
  </>
}

function InstancedForest({ lowPower }: { lowPower: boolean }) {
  const trunk = useRef<THREE.InstancedMesh>(null)
  const canopyLower = useRef<THREE.InstancedMesh>(null)
  const canopyUpper = useRef<THREE.InstancedMesh>(null)
  const trees = useMemo(() => {
    const result: { x: number; z: number; height: number; scale: number }[] = []
    let seed = 81421
    const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
    const count = lowPower ? 13 : 38
    for (let i = 0; i < count * 7 && result.length < count; i++) {
      const angle = random() * Math.PI * 2
      const radius = 10.8 + random() * 5.1
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      if (ZONES.some(zone => Math.hypot(zone.pos[0] - x, zone.pos[2] - z) < 2.7)) continue
      result.push({ x, z, height: 2.3 + random() * 1.5, scale: .8 + random() * .55 })
    }
    return result
  }, [lowPower])
  useEffect(() => {
    const dummy = new THREE.Object3D()
    trees.forEach((tree, index) => {
      const y = getTerrainHeight(tree.x, tree.z)
      dummy.position.set(tree.x, y + tree.height * .34, tree.z)
      dummy.scale.set(tree.scale, tree.height * .68, tree.scale)
      dummy.rotation.set(0, index * 1.71, 0)
      dummy.updateMatrix()
      trunk.current?.setMatrixAt(index, dummy.matrix)

      const lean = Math.sin(index * 12.7) * .11
      dummy.position.set(tree.x + lean, y + tree.height * .76, tree.z)
      dummy.scale.set(tree.scale * (1.02 + .12 * Math.sin(index)), tree.height * .43, tree.scale * 1.08)
      dummy.rotation.set(.06 * Math.sin(index * 4), index * 1.71, .06 * Math.cos(index * 3))
      dummy.updateMatrix()
      canopyLower.current?.setMatrixAt(index, dummy.matrix)

      dummy.position.set(tree.x - lean * .5, y + tree.height * 1.04, tree.z + .05 * Math.cos(index * 2))
      dummy.scale.set(tree.scale * .79, tree.height * .34, tree.scale * .82)
      dummy.rotation.set(.04 * Math.cos(index * 5), index * 1.71 + .3, .05 * Math.sin(index * 6))
      dummy.updateMatrix()
      canopyUpper.current?.setMatrixAt(index, dummy.matrix)
    })
    for (const mesh of [trunk.current, canopyLower.current, canopyUpper.current]) if (mesh) mesh.instanceMatrix.needsUpdate = true
  }, [trees])
  return <>
    <instancedMesh ref={trunk} args={[undefined, undefined, trees.length]} castShadow receiveShadow>
      <cylinderGeometry args={[.11, .22, 1, 12, 3]} /><meshStandardMaterial color="#594638" roughness={.96} />
    </instancedMesh>
    <instancedMesh ref={canopyLower} args={[undefined, undefined, trees.length]} castShadow receiveShadow>
      <sphereGeometry args={[1, 24, 18]} /><meshStandardMaterial color="#315b3f" roughness={.94} />
    </instancedMesh>
    <instancedMesh ref={canopyUpper} args={[undefined, undefined, trees.length]} castShadow receiveShadow>
      <sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial color="#47734c" roughness={.95} />
    </instancedMesh>
  </>
}

function SquareRoof({ y, width, color, metal = false }: { y: number; width: number; color: string; metal?: boolean }) {
  return <group position={[0, y, 0]}>
    <mesh castShadow receiveShadow rotation={[0, Math.PI / 4, 0]}>
      <cylinderGeometry args={[width * .22, width * .72, .55, 4, 1]} />
      <meshStandardMaterial color={color} roughness={metal ? .38 : .82} metalness={metal ? .25 : .03} />
    </mesh>
    <mesh position={[0, -.32, 0]} castShadow><boxGeometry args={[width * 1.18, .12, width * 1.18]} /><meshStandardMaterial color={metal ? '#ad8c5d' : '#6f5c42'} roughness={.84} /></mesh>
  </group>
}

function ZoneStructure({ zone, onClick, lowPower, stoneMap }: { zone: typeof ZONES[number]; onClick: () => void; lowPower: boolean; stoneMap: THREE.Texture }) {
  const group = useRef<THREE.Group>(null)
  const [hover, setHover] = useState(false)
  const stone = hover ? '#b4a58c' : '#827965'
  const warmStone = hover ? '#c9b498' : '#9b886d'
  const building = useMemo(() => {
    if (zone.kind === 'gate') return <>
      {[[-.95, 1, 0], [.95, 1, 0]].map(([x, y, z], i) => <group key={i} position={[x, y, z]}>
        <mesh position={[0, .1, 0]} castShadow><boxGeometry args={[.72, 2.05, .8]} /><meshStandardMaterial map={stoneMap} color={stone} roughness={.9} /></mesh>
        <mesh position={[0, 1.25, 0]} castShadow rotation={[0, Math.PI / 4, 0]}><cylinderGeometry args={[.34, .59, .62, 4]} /><meshStandardMaterial map={stoneMap} color={warmStone} roughness={.92} /></mesh>
        <mesh position={[0, 1.62, 0]}><boxGeometry args={[.62, .12, .62]} /><meshStandardMaterial color="#c6a266" roughness={.72} /></mesh>
      </group>)}
      <mesh position={[0, 1.85, 0]} castShadow><boxGeometry args={[2.8, .36, .7]} /><meshStandardMaterial map={stoneMap} color={warmStone} roughness={.92} /></mesh>
      <mesh position={[0, 2.09, 0]}><boxGeometry args={[2.9, .08, .78]} /><meshStandardMaterial color="#5b4732" roughness={.8} /></mesh>
      <mesh position={[0, 1.9, .03]}><torusGeometry args={[.34, .055, 8, 32]} /><meshStandardMaterial color="#d3b570" metalness={.35} roughness={.42} /></mesh>
    </>
    if (zone.kind === 'calendar') return <>
      <mesh position={[0, .92, 0]} castShadow><cylinderGeometry args={[1.12, 1.35, 1.48, 12]} /><meshStandardMaterial map={stoneMap} color={stone} roughness={.9} /></mesh>
      <mesh position={[0, 1.7, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[1.02, .07, 10, 48]} /><meshStandardMaterial color="#bd9b61" metalness={.32} roughness={.5} /></mesh>
      <mesh position={[0, 2.13, 0]} rotation={[0, 0, -.42]} castShadow><coneGeometry args={[.16, 1.2, 8]} /><meshStandardMaterial color="#dec285" metalness={.2} roughness={.48} /></mesh>
      {!lowPower && Array.from({ length: 12 }).map((_, i) => <mesh key={i} position={[Math.cos(i * Math.PI / 6) * .82, 1.73, Math.sin(i * Math.PI / 6) * .82]}><boxGeometry args={[.08, .12, .08]} /><meshStandardMaterial color="#ead7a7" /></mesh>)}
    </>
    if (zone.kind === 'library') return <>
      <mesh position={[0, .78, 0]} castShadow><boxGeometry args={[2.65, 1.24, 1.92]} /><meshStandardMaterial map={stoneMap} color={stone} roughness={.94} /></mesh>
      <mesh position={[0, 1.52, 0]} castShadow><boxGeometry args={[2.9, .16, 2.18]} /><meshStandardMaterial color="#594635" roughness={.82} /></mesh>
      {[-.82, 0, .82].map((x, i) => <group key={i} position={[x, .9, 1.01]}><mesh position={[0, .35, 0]}><boxGeometry args={[.42, .58, .09]} /><meshStandardMaterial color={['#8c553d', '#a17a43', '#5d6f54'][i]} roughness={.74} /></mesh><mesh position={[0, .04, 0]}><boxGeometry args={[.5, .08, .15]} /><meshStandardMaterial color="#d1b27a" roughness={.8} /></mesh></group>)}
      <SquareRoof y={1.82} width={3.15} color="#554839" />
    </>
    if (zone.kind === 'observatory') return <>
      <mesh position={[0, .88, 0]} castShadow><cylinderGeometry args={[1.1, 1.34, 1.45, 12]} /><meshStandardMaterial map={stoneMap} color={stone} roughness={.9} /></mesh>
      <mesh position={[0, 1.68, 0]} castShadow><cylinderGeometry args={[.78, .93, .18, 12]} /><meshStandardMaterial color="#9c8b6b" roughness={.82} /></mesh>
      <group position={[0, 1.9, -.08]} rotation={[.25, 0, -.45]}>
        <mesh castShadow><cylinderGeometry args={[.13, .18, 1.24, 12]} /><meshStandardMaterial color="#6a665a" metalness={.42} roughness={.43} /></mesh>
        <mesh position={[0, .64, 0]}><torusGeometry args={[.2, .045, 8, 20]} /><meshStandardMaterial color="#cdb373" metalness={.45} roughness={.35} /></mesh>
        <mesh position={[0, .68, 0]}><sphereGeometry args={[.12, 12, 12]} /><meshPhysicalMaterial color="#8ec6cb" roughness={.18} transmission={.25} /></mesh>
      </group>
      <SquareRoof y={2.05} width={2.35} color="#49584e" />
    </>
    if (zone.kind === 'ai') return <>
      <mesh position={[0, .63, 0]} castShadow><boxGeometry args={[2.2, .74, 2.2]} /><meshStandardMaterial color="#56515d" roughness={.52} metalness={.16} /></mesh>
      <mesh position={[0, 1.65, 0]} castShadow rotation={[0, Math.PI / 4, 0]}><icosahedronGeometry args={[.92, 1]} /><meshPhysicalMaterial color="#a995d2" roughness={.19} metalness={.18} transmission={.34} thickness={.7} clearcoat={1} emissive="#59418e" emissiveIntensity={hover ? .35 : .12} /></mesh>
      {!lowPower && Array.from({ length: 3 }).map((_, i) => <mesh key={i} position={[0, 1.6, 0]} rotation={[Math.PI / 2 + i * .34, i * .6, 0]}><torusGeometry args={[1.32 + i * .13, .018, 8, 48]} /><meshStandardMaterial color="#d6c5fa" emissive="#957bd0" emissiveIntensity={.48} metalness={.5} roughness={.3} /></mesh>)}
    </>
    return <>
      <mesh position={[0, .25, 0]} castShadow><boxGeometry args={[3.2, .38, 2.8]} /><meshStandardMaterial map={stoneMap} color="#8c7e65" roughness={.94} /></mesh>
      <mesh position={[0, .52, 0]} castShadow><boxGeometry args={[2.7, .22, 2.28]} /><meshStandardMaterial map={stoneMap} color={stone} roughness={.92} /></mesh>
      {[-1, 1].flatMap(x => [-.78, .78].map(z => <mesh key={`${x}-${z}`} position={[x, 1.3, z]} castShadow><cylinderGeometry args={[.11, .15, 1.35, 10]} /><meshStandardMaterial color="#665640" roughness={.83} /></mesh>))}
      <mesh position={[0, 1.95, 0]} castShadow><boxGeometry args={[3, .14, 2.6]} /><meshStandardMaterial color="#574633" roughness={.82} /></mesh>
      <SquareRoof y={2.23} width={3.4} color="#554638" />
      <SquareRoof y={2.64} width={2.55} color="#644b37" />
    </>
  }, [zone.kind, stone, warmStone, lowPower])

  return <group ref={group} position={[zone.pos[0], getTerrainHeight(zone.pos[0], zone.pos[2]) + .08, zone.pos[2]]} onClick={event => { event.stopPropagation(); onClick() }} onPointerOver={event => { event.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer' }} onPointerOut={() => { setHover(false); document.body.style.cursor = 'auto' }}>
    <mesh position={[0, .1, 0]} receiveShadow><boxGeometry args={[3.55, .28, 3.05]} /><meshStandardMaterial map={stoneMap} color={warmStone} roughness={.95} /></mesh>
    <mesh position={[0, .3, 1.68]} castShadow><boxGeometry args={[1.35, .18, 1.04]} /><meshStandardMaterial color="#9a886a" roughness={.9} /></mesh>
    {building}
    <mesh position={[0, 1.3, 0]} scale={[2.5, 3.3, 2.15]} visible={false}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial /></mesh>
  </group>
}

function StonePath({ from, to }: { from: [number, number, number]; to: [number, number, number] }) {
  const curve = useMemo(() => {
    const points = [
      [from[0], from[2]],
      [from[0] * .72 + to[0] * .28, from[2] * .72 + to[2] * .28],
      [from[0] * .34 + to[0] * .66, from[2] * .34 + to[2] * .66],
      [to[0], to[2]],
    ]
    return new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, getTerrainHeight(x, z) + .15, z)))
  }, [from, to])
  return <mesh receiveShadow><tubeGeometry args={[curve, 32, .19, 6, false]} /><meshStandardMaterial color="#8b806b" roughness={.95} /></mesh>
}

function World({ onZone, night, lowPower }: { onZone: (zone: ZoneId) => void; night: boolean; lowPower: boolean }) {
  const waterRef = useRef<THREE.Mesh>(null)
  const stoneMap = useMemo(makeWeatheredStoneTexture, [])
  const rippleMap = useMemo(makeWaterRippleTexture, [])
  useEffect(() => () => { stoneMap.dispose(); rippleMap.dispose() }, [stoneMap, rippleMap])
  useFrame(({ clock }) => {
    if (!lowPower) {
      if (waterRef.current) waterRef.current.position.y = -.29 + Math.sin(clock.getElapsedTime() * .42) * .012
      rippleMap.offset.x = clock.getElapsedTime() * .0015
      rippleMap.offset.y = clock.getElapsedTime() * .0008
    }
  })
  return <>
    <PhotographicHorizon night={night} />
    <hemisphereLight args={[night ? '#91a6c9' : '#e5f0e9', night ? '#17231e' : '#675746', night ? .74 : 1.22]} />
    <ambientLight intensity={night ? .22 : .36} />
    <directionalLight castShadow position={night ? [-6, 10, 2] : [-8, 16, 7]} intensity={night ? .75 : 2.5} color={night ? '#b7c4e1' : '#ffe2b2'} shadow-mapSize-width={lowPower ? 512 : 2048} shadow-mapSize-height={lowPower ? 512 : 2048} shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-bias={-.00018} />
    <spotLight position={[0, 12, -3]} angle={.62} penumbra={.75} intensity={night ? .65 : 1.7} color={night ? '#efcf95' : '#fff1d1'} castShadow={!lowPower} />
    <fog attach="fog" args={[night ? '#18232a' : '#87a594', 31, 90]} />
    <IslandTerrain />
    <mesh ref={waterRef} position={[0, -.29, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[220, 220]} />
      <meshPhysicalMaterial color={night ? '#17343a' : '#28534f'} roughness={.27} metalness={.02} clearcoat={.72} clearcoatRoughness={.24} bumpMap={rippleMap} bumpScale={.035} envMapIntensity={1.05} />
    </mesh>
    {ZONES.map(zone => <StonePath key={`path-${zone.id}`} from={[0, 0, 0]} to={zone.pos} />)}
    <InstancedForest lowPower={lowPower} />
    {ZONES.map(zone => <ZoneStructure key={zone.id} zone={zone} lowPower={lowPower} stoneMap={stoneMap} onClick={() => onZone(zone.id)} />)}
    {!lowPower && <group position={[0, .48, 1.6]}>
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <mesh key={i} position={[Math.cos(i * Math.PI / 4) * 1.9, Math.sin(i * Math.PI / 4) * .06, Math.sin(i * Math.PI / 4) * 1.9]} rotation={[0, -i * Math.PI / 4, 0]} castShadow><coneGeometry args={[.18, .72, 6]} /><meshStandardMaterial color={i % 2 ? '#5c744d' : '#687b52'} roughness={.95} /></mesh>)}
    </group>}
    {ZONES.map(zone => <Html key={`label-${zone.id}`} position={[zone.pos[0], getTerrainHeight(zone.pos[0], zone.pos[2]) + 4.0, zone.pos[2]]} center distanceFactor={17} occlude={false}>
      <button aria-label={`Buka ${zone.nama}`} onClick={() => onZone(zone.id)} style={{ background: 'rgba(10,15,13,.82)', color: '#f4d58e', border: '1px solid rgba(237,203,135,.72)', borderRadius: 999, padding: '8px 12px', fontSize: 11, whiteSpace: 'nowrap', cursor: 'pointer', backdropFilter: 'blur(10px)', boxShadow: '0 5px 18px rgba(0,0,0,.28)' }}>{zone.ikon} {zone.nama}</button>
    </Html>)}
  </>
}

export default function Scene3D({ onZone, night, autoRotate }: { onZone: (zone: ZoneId) => void; night: boolean; autoRotate: boolean }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <Scene2D onZone={onZone} />
  const memory = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8 : 8
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const lowPower = memory <= 4 || reducedMotion
  const dpr = typeof window !== 'undefined' && window.innerWidth < 700 ? 1 : lowPower ? 1 : 1.35
  return <div className="relative h-full min-h-[420px] w-full overflow-hidden rounded-2xl" role="group" aria-label="Lingkungan 3D Nusantara. Gunakan kontrol sentuh atau mouse untuk memutar dan memperbesar. Pilih label ruang untuk membuka fitur.">
    <Canvas camera={{ position: [0, 10, 23], fov: 48 }} dpr={dpr} shadows={!lowPower} gl={{ antialias: true, powerPreference: 'high-performance' }} onCreated={({ gl }) => {
      gl.setPixelRatio(Math.min(gl.getPixelRatio(), dpr))
      gl.toneMapping = THREE.ACESFilmicToneMapping
      gl.toneMappingExposure = 1.05
      gl.outputColorSpace = THREE.SRGBColorSpace
    }} fallback={<div className="p-5 text-center text-amber-100">WebGL tidak tersedia. Gunakan mode 2D.</div>}>
      <World onZone={onZone} night={night} lowPower={lowPower} />
      <OrbitControls enableDamping dampingFactor={.075} autoRotate={autoRotate && !lowPower} autoRotateSpeed={.28} maxPolarAngle={Math.PI / 2.05} minDistance={7} maxDistance={42} target={[0, 1.25, 0]} />
    </Canvas>
    <div className="pointer-events-none absolute left-3 top-3 rounded-xl border border-white/25 bg-black/50 px-3 py-2 text-[10px] text-white/85 backdrop-blur-md sm:text-xs">
      <span className="font-semibold tracking-wide text-amber-100">JAGAT NUSANTARA · DUNIA 3D FOTOREALISTIK</span>
      <span className="mt-0.5 block">Visualisasi artistik prosedural · bukan rekonstruksi arkeologis terverifikasi</span>
    </div>
    <button onClick={() => setFailed(true)} className="absolute bottom-2 right-2 rounded-lg border border-white/30 bg-black/70 px-3 py-2 text-xs text-white backdrop-blur">Jika 3D lambat, buka mode 2D</button>
  </div>
}
