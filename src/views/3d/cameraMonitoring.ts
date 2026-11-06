import * as THREE from 'three'
import type { Device } from './useAlarmQueue'

export type CameraVideoType = 'auto' | 'file' | 'hls'

export interface CameraCoverage {
  horizontalFov: number
  distance: number
  aspect: number
  estimated: boolean
}

export interface CameraDevice extends Device {
  position: [number, number, number]
  look: [number, number, number]
  videoUrl?: string
  videoType?: CameraVideoType
  coverage?: Partial<CameraCoverage>
}

const boundedNumber = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max ? value : fallback

export const getCameraCoverage = (coverage?: Partial<CameraCoverage>): CameraCoverage => {
  const horizontalFov = boundedNumber(coverage?.horizontalFov, 10, 140, 70)
  const distance = boundedNumber(coverage?.distance, 1, 100, 20)
  const aspect = boundedNumber(coverage?.aspect, 0.5, 4, 16 / 9)
  return {
    horizontalFov,
    distance,
    aspect,
    estimated: coverage?.estimated !== false || coverage.horizontalFov !== horizontalFov
      || coverage.distance !== distance || coverage.aspect !== aspect
  }
}

export const isSupportedVideoUrl = (value: string) => {
  if (!value) return true
  if (value.startsWith('/') && !value.startsWith('//')) return true
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

// 摄像机 Group 的 lookAt 指向局部 +Z，视锥使用相同的轴向。
export function createCameraCoverage(coverage: CameraCoverage) {
  const { horizontalFov, distance, aspect } = getCameraCoverage(coverage)
  const halfWidth = Math.tan(THREE.MathUtils.degToRad(horizontalFov / 2)) * distance
  const halfHeight = halfWidth / aspect
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, 0,
    -halfWidth, -halfHeight, distance,
    halfWidth, -halfHeight, distance,
    halfWidth, halfHeight, distance,
    -halfWidth, halfHeight, distance
  ], 3))
  geometry.setIndex([0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 1, 4, 1, 2, 3, 1, 3, 4])
  geometry.computeVertexNormals()

  const group = new THREE.Group()
  group.name = 'selected-camera-coverage'
  group.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    color: 0x38c9ff,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false
  })))
  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry), new THREE.LineBasicMaterial({
    color: 0x64e4ff,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    toneMapped: false
  })))
  return group
}

export function disposeCameraCoverage(group: THREE.Group) {
  group.removeFromParent()
  group.traverse((object) => {
    if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
      object.geometry.dispose()
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      materials.forEach((material) => material.dispose())
    }
  })
}
