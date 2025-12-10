'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Text } from '@react-three/drei'

interface WatchPartsProps {
  isRunning: boolean
  speed: number
  explodedView: number
  selectedPart: string | null
  onSelectPart: (part: string | null) => void
  showLayer: 'all' | 'mainspring' | 'gear-train' | 'escapement' | 'balance'
  cameraPreset: string
}

export default function WatchParts({
  isRunning,
  speed,
  explodedView,
  selectedPart,
  onSelectPart,
  showLayer,
}: WatchPartsProps) {
  // Refs for all rotating parts
  const barrelRef = useRef<THREE.Group>(null)
  const centerWheelRef = useRef<THREE.Group>(null)
  const thirdWheelRef = useRef<THREE.Group>(null)
  const fourthWheelRef = useRef<THREE.Group>(null)
  const escapeWheelRef = useRef<THREE.Group>(null)
  const palletRef = useRef<THREE.Group>(null)
  const balanceWheelRef = useRef<THREE.Group>(null)
  const hairspringRef = useRef<THREE.Group>(null)

  // Animation logic
  useFrame((state, delta) => {
    if (!isRunning) return

    const dt = delta * speed

    // Mainspring barrel - rotates very slowly (1 rotation per 36 hours in real watch)
    if (barrelRef.current) {
      barrelRef.current.rotation.z += dt * 0.05
    }

    // Center wheel (1 rotation per hour) - geared down from barrel
    if (centerWheelRef.current) {
      centerWheelRef.current.rotation.z -= dt * 0.3
    }

    // Third wheel - faster gear ratio
    if (thirdWheelRef.current) {
      thirdWheelRef.current.rotation.z += dt * 2.4
    }

    // Fourth wheel (1 rotation per minute) - drives escape wheel
    if (fourthWheelRef.current) {
      fourthWheelRef.current.rotation.z -= dt * 6
    }

    // Escape wheel - ticks discretely (real watches have ~28800 beats per hour = 8 Hz)
    if (escapeWheelRef.current) {
      const tickSpeed = dt * 50
      escapeWheelRef.current.rotation.z += tickSpeed
    }

    // Pallet fork - oscillates with escapement
    if (palletRef.current) {
      const time = state.clock.getElapsedTime() * speed
      palletRef.current.rotation.z = Math.sin(time * 16) * 0.15
    }

    // Balance wheel - oscillates at natural frequency (5 Hz for visual appeal)
    if (balanceWheelRef.current) {
      const time = state.clock.getElapsedTime() * speed
      balanceWheelRef.current.rotation.z = Math.sin(time * 10) * Math.PI * 1.5
    }

    // Hairspring - subtle oscillation with balance wheel
    if (hairspringRef.current) {
      const time = state.clock.getElapsedTime() * speed
      const oscillation = Math.sin(time * 10) * 0.3
      hairspringRef.current.rotation.z = oscillation
      hairspringRef.current.scale.setScalar(1 + oscillation * 0.1)
    }
  })

  // Materials
  const brassMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0xb8860b,
        metalness: 0.8,
        roughness: 0.2,
      }),
    []
  )

  const steelMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0xa0a0a0,
        metalness: 0.9,
        roughness: 0.1,
      }),
    []
  )

  const rubyMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x880000,
        metalness: 0.3,
        roughness: 0.1,
        transparent: true,
        opacity: 0.8,
      }),
    []
  )

  const goldMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0xffd700,
        metalness: 0.9,
        roughness: 0.15,
      }),
    []
  )

  const highlightMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x00ffff,
        emissive: 0x00ffff,
        emissiveIntensity: 0.5,
        metalness: 0.8,
        roughness: 0.2,
      }),
    []
  )

  // Helper to check if part should be visible
  const isVisible = (layer: string) => {
    return showLayer === 'all' || showLayer === layer
  }

  // Helper to get material (highlighted if selected)
  const getMaterial = (partName: string, defaultMaterial: THREE.Material) => {
    return selectedPart === partName ? highlightMaterial : defaultMaterial
  }

  // Gear tooth geometry generator
  const createGearGeometry = (teeth: number, innerRadius: number, outerRadius: number, thickness: number) => {
    const shape = new THREE.Shape()
    const toothAngle = (Math.PI * 2) / teeth

    for (let i = 0; i < teeth; i++) {
      const angle1 = i * toothAngle
      const angle2 = angle1 + toothAngle * 0.4
      const angle3 = angle1 + toothAngle * 0.6
      const angle4 = angle1 + toothAngle

      if (i === 0) {
        shape.moveTo(Math.cos(angle1) * innerRadius, Math.sin(angle1) * innerRadius)
      }

      shape.lineTo(Math.cos(angle1) * innerRadius, Math.sin(angle1) * innerRadius)
      shape.lineTo(Math.cos(angle2) * outerRadius, Math.sin(angle2) * outerRadius)
      shape.lineTo(Math.cos(angle3) * outerRadius, Math.sin(angle3) * outerRadius)
      shape.lineTo(Math.cos(angle4) * innerRadius, Math.sin(angle4) * innerRadius)
    }

    shape.closePath()

    const extrudeSettings = {
      depth: thickness,
      bevelEnabled: false,
    }

    return new THREE.ExtrudeGeometry(shape, extrudeSettings)
  }

  return (
    <group>
      {/* Mainspring Barrel */}
      {isVisible('mainspring') && (
        <group
          ref={barrelRef}
          position={[explodedView * -3, 0, 0]}
          onClick={(e) => {
            e.stopPropagation()
            onSelectPart('barrel')
          }}
        >
          {/* Barrel drum */}
          <mesh material={getMaterial('barrel', brassMaterial)} castShadow>
            <cylinderGeometry args={[1.5, 1.5, 0.4, 32]} />
          </mesh>
          {/* Barrel arbor (center shaft) */}
          <mesh material={steelMaterial} position={[0, 0, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.15, 0.5, 16]} />
          </mesh>
          {/* Mainspring visualization (spiral inside) */}
          <mesh material={goldMaterial} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.8, 0.05, 8, 32]} />
          </mesh>
          <mesh material={goldMaterial} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.0, 0.05, 8, 32]} />
          </mesh>
          {selectedPart === 'barrel' && (
            <Text position={[0, 2, 0]} fontSize={0.3} color="cyan">
              Mainspring Barrel
              {'\n'}Stores energy
            </Text>
          )}
        </group>
      )}

      {/* Center Wheel (1st in gear train) */}
      {isVisible('gear-train') && (
        <group
          ref={centerWheelRef}
          position={[explodedView * -1, 0, explodedView * 1]}
          onClick={(e) => {
            e.stopPropagation()
            onSelectPart('center-wheel')
          }}
        >
          <mesh
            material={getMaterial('center-wheel', brassMaterial)}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <primitive object={createGearGeometry(80, 0.6, 1.2, 0.15)} />
          </mesh>
          {/* Center post */}
          <mesh material={steelMaterial} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.4, 16]} />
          </mesh>
          {/* Jewel bearing */}
          <mesh material={rubyMaterial} position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.08, 16]} />
          </mesh>
          {selectedPart === 'center-wheel' && (
            <Text position={[0, 2, 0]} fontSize={0.3} color="cyan">
              Center Wheel
              {'\n'}1 rotation/hour
            </Text>
          )}
        </group>
      )}

      {/* Third Wheel */}
      {isVisible('gear-train') && (
        <group
          ref={thirdWheelRef}
          position={[explodedView * 1, 0, explodedView * 1.5]}
          onClick={(e) => {
            e.stopPropagation()
            onSelectPart('third-wheel')
          }}
        >
          <mesh
            material={getMaterial('third-wheel', brassMaterial)}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <primitive object={createGearGeometry(64, 0.5, 0.9, 0.12)} />
          </mesh>
          <mesh material={steelMaterial} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 0.35, 16]} />
          </mesh>
          <mesh material={rubyMaterial} position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.13, 0.13, 0.08, 16]} />
          </mesh>
          {selectedPart === 'third-wheel' && (
            <Text position={[0, 2, 0]} fontSize={0.3} color="cyan">
              Third Wheel
              {'\n'}Gear train
            </Text>
          )}
        </group>
      )}

      {/* Fourth Wheel */}
      {isVisible('gear-train') && (
        <group
          ref={fourthWheelRef}
          position={[explodedView * 3, 0, explodedView * 1]}
          onClick={(e) => {
            e.stopPropagation()
            onSelectPart('fourth-wheel')
          }}
        >
          <mesh
            material={getMaterial('fourth-wheel', brassMaterial)}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <primitive object={createGearGeometry(48, 0.4, 0.75, 0.1)} />
          </mesh>
          <mesh material={steelMaterial} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 0.3, 16]} />
          </mesh>
          <mesh material={rubyMaterial} position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.08, 16]} />
          </mesh>
          {selectedPart === 'fourth-wheel' && (
            <Text position={[0, 2, 0]} fontSize={0.3} color="cyan">
              Fourth Wheel
              {'\n'}1 rotation/min
            </Text>
          )}
        </group>
      )}

      {/* Escape Wheel */}
      {isVisible('escapement') && (
        <group
          ref={escapeWheelRef}
          position={[explodedView * 5, 0, 0]}
          onClick={(e) => {
            e.stopPropagation()
            onSelectPart('escape-wheel')
          }}
        >
          {/* Swiss lever escapement wheel with distinctive tooth shape */}
          <mesh
            material={getMaterial('escape-wheel', steelMaterial)}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <primitive object={createGearGeometry(15, 0.3, 0.6, 0.08)} />
          </mesh>
          <mesh material={steelMaterial} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 0.25, 16]} />
          </mesh>
          {selectedPart === 'escape-wheel' && (
            <Text position={[0, 2, 0]} fontSize={0.3} color="cyan">
              Escape Wheel
              {'\n'}Regulates release
            </Text>
          )}
        </group>
      )}

      {/* Pallet Fork */}
      {isVisible('escapement') && (
        <group
          ref={palletRef}
          position={[explodedView * 5, 0, explodedView * -2]}
          onClick={(e) => {
            e.stopPropagation()
            onSelectPart('pallet')
          }}
        >
          {/* Fork body */}
          <mesh material={getMaterial('pallet', steelMaterial)} castShadow>
            <boxGeometry args={[0.15, 0.1, 1.2]} />
          </mesh>
          {/* Entry pallet */}
          <mesh material={rubyMaterial} position={[0, 0, 0.5]} castShadow>
            <boxGeometry args={[0.2, 0.12, 0.15]} />
          </mesh>
          {/* Exit pallet */}
          <mesh material={rubyMaterial} position={[0, 0, -0.5]} castShadow>
            <boxGeometry args={[0.2, 0.12, 0.15]} />
          </mesh>
          {/* Pivot */}
          <mesh material={steelMaterial} position={[0, -0.3, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 0.2, 16]} />
          </mesh>
          {selectedPart === 'pallet' && (
            <Text position={[0, 2, 0]} fontSize={0.3} color="cyan">
              Pallet Fork
              {'\n'}Escapement lever
            </Text>
          )}
        </group>
      )}

      {/* Balance Wheel */}
      {isVisible('balance') && (
        <group
          ref={balanceWheelRef}
          position={[explodedView * 7, 0, explodedView * -2]}
          onClick={(e) => {
            e.stopPropagation()
            onSelectPart('balance')
          }}
        >
          {/* Balance rim */}
          <mesh
            material={getMaterial('balance', goldMaterial)}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <torusGeometry args={[0.8, 0.08, 16, 32]} />
          </mesh>
          {/* Spokes */}
          <mesh material={goldMaterial} castShadow>
            <boxGeometry args={[1.6, 0.05, 0.05]} />
          </mesh>
          <mesh material={goldMaterial} rotation={[0, 0, Math.PI / 2]} castShadow>
            <boxGeometry args={[1.6, 0.05, 0.05]} />
          </mesh>
          {/* Balance staff */}
          <mesh material={steelMaterial} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 0.4, 16]} />
          </mesh>
          {/* Regulating screws (6 around rim) */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const angle = (i * Math.PI * 2) / 6
            return (
              <mesh
                key={i}
                material={brassMaterial}
                position={[Math.cos(angle) * 0.8, 0, Math.sin(angle) * 0.8]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.05, 0.05, 0.15, 8]} />
              </mesh>
            )
          })}
          {selectedPart === 'balance' && (
            <Text position={[0, 2, 0]} fontSize={0.3} color="cyan">
              Balance Wheel
              {'\n'}Oscillates 28800 BPH
            </Text>
          )}
        </group>
      )}

      {/* Hairspring (Balance Spring) */}
      {isVisible('balance') && (
        <group
          ref={hairspringRef}
          position={[explodedView * 7, explodedView * -1.5, explodedView * -2]}
          onClick={(e) => {
            e.stopPropagation()
            onSelectPart('hairspring')
          }}
        >
          {/* Spiral spring - multiple rings */}
          {[0.2, 0.3, 0.4, 0.5, 0.6].map((radius, i) => (
            <mesh
              key={i}
              material={getMaterial('hairspring', steelMaterial)}
              rotation={[Math.PI / 2, 0, i * 0.3]}
            >
              <torusGeometry args={[radius, 0.01, 8, 32]} />
            </mesh>
          ))}
          {selectedPart === 'hairspring' && (
            <Text position={[0, 2, 0]} fontSize={0.3} color="cyan">
              Hairspring
              {'\n'}Returns balance wheel
            </Text>
          )}
        </group>
      )}

      {/* Base plate */}
      <mesh
        material={brassMaterial}
        position={[0, -0.5, 0]}
        receiveShadow
        onClick={() => onSelectPart(null)}
      >
        <boxGeometry args={[12, 0.2, 6]} />
      </mesh>

      {/* Bridge plates over gears */}
      <mesh material={brassMaterial} position={[2, 0.4, 0.5]} castShadow>
        <boxGeometry args={[6, 0.1, 3]} />
      </mesh>
    </group>
  )
}
