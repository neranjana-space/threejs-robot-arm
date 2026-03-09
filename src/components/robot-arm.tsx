// components/RobotArm.tsx
import * as THREE from 'three'
import { useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { GLTF } from 'three-stdlib'

// Correct type definition
type GLTFResult = GLTF & {
  nodes: Record<string, THREE.Object3D>
  materials: Record<string, THREE.Material>
}

interface RobotArmProps {
  joint1Rotation?: number
  joint2Rotation?: number
  joint3Rotation?: number
  scale?: number
}

export function RobotArm({
  joint1Rotation = 0,
  joint2Rotation = 0,
  joint3Rotation = 0,
  scale = 1
}: RobotArmProps) {
  const gltf = useGLTF('/models/industrial-robot-arm.glb') as GLTFResult

  const joint1Ref = useRef<THREE.Group>(null)
  const joint2Ref = useRef<THREE.Group>(null)
  const joint3Ref = useRef<THREE.Group>(null)

  // Smooth animation
  useFrame(() => {
    if (joint1Ref.current) {
      joint1Ref.current.rotation.y = THREE.MathUtils.lerp(
        joint1Ref.current.rotation.y,
        joint1Rotation,
        0.1
      )
    }
    if (joint2Ref.current) {
      joint2Ref.current.rotation.z = THREE.MathUtils.lerp(
        joint2Ref.current.rotation.z,
        joint2Rotation,
        0.1
      )
    }
    if (joint3Ref.current) {
      joint3Ref.current.rotation.z = THREE.MathUtils.lerp(
        joint3Ref.current.rotation.z,
        joint3Rotation,
        0.1
      )
    }
  })

  return (
    <group scale={scale} dispose={null}>
      <primitive object={gltf.scene} />
    </group>
  )
}

useGLTF.preload('/models/industrial-robot-arm.glb')
