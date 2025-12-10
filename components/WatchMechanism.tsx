'use client'

import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { useState, useRef } from 'react'
import * as THREE from 'three'
import WatchParts from './WatchParts'
import Controls from './Controls'

export default function WatchMechanism() {
  const [isRunning, setIsRunning] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [explodedView, setExplodedView] = useState(0)
  const [selectedPart, setSelectedPart] = useState<string | null>(null)
  const [showLayer, setShowLayer] = useState<'all' | 'mainspring' | 'gear-train' | 'escapement' | 'balance'>('all')
  const [cameraPreset, setCameraPreset] = useState<'default' | 'top' | 'side' | 'detail'>('default')

  return (
    <div className="w-screen h-screen bg-gradient-to-b from-gray-900 to-black">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[8, 8, 8]} fov={50} />
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={3}
          maxDistance={30}
        />

        <ambientLight intensity={0.3} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <directionalLight position={[-10, -10, -5]} intensity={0.3} />
        <pointLight position={[0, 5, 0]} intensity={0.5} />

        <WatchParts
          isRunning={isRunning}
          speed={speed}
          explodedView={explodedView}
          selectedPart={selectedPart}
          onSelectPart={setSelectedPart}
          showLayer={showLayer}
          cameraPreset={cameraPreset}
        />

        <gridHelper args={[20, 20, 0x444444, 0x222222]} position={[0, -3, 0]} />
      </Canvas>

      <Controls
        isRunning={isRunning}
        setIsRunning={setIsRunning}
        speed={speed}
        setSpeed={setSpeed}
        explodedView={explodedView}
        setExplodedView={setExplodedView}
        selectedPart={selectedPart}
        setSelectedPart={setSelectedPart}
        showLayer={showLayer}
        setShowLayer={setShowLayer}
        cameraPreset={cameraPreset}
        setCameraPreset={setCameraPreset}
      />
    </div>
  )
}
