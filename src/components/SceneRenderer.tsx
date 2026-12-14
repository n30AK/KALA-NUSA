import { lazy, Suspense } from 'react'
import type { ZoneId } from './Scene3D'
import Scene2D from './Scene2D'
export type SceneMode = '3d' | '2d'
const Scene3D = lazy(() => import('./Scene3D'))

export default function SceneRenderer({ onZone, night, autoRotate, mode }: { onZone: (z: ZoneId) => void; night: boolean; autoRotate: boolean; mode: SceneMode }) {
  if (mode === '2d') return <Scene2D onZone={onZone} />
  return <Suspense fallback={<Scene2D onZone={onZone} />}><Scene3D onZone={onZone} night={night} autoRotate={autoRotate} /></Suspense>
}
