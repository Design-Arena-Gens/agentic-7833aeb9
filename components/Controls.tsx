'use client'

interface ControlsProps {
  isRunning: boolean
  setIsRunning: (value: boolean) => void
  speed: number
  setSpeed: (value: number) => void
  explodedView: number
  setExplodedView: (value: number) => void
  selectedPart: string | null
  setSelectedPart: (value: string | null) => void
  showLayer: 'all' | 'mainspring' | 'gear-train' | 'escapement' | 'balance'
  setShowLayer: (value: 'all' | 'mainspring' | 'gear-train' | 'escapement' | 'balance') => void
  cameraPreset: string
  setCameraPreset: (value: 'default' | 'top' | 'side' | 'detail') => void
}

export default function Controls({
  isRunning,
  setIsRunning,
  speed,
  setSpeed,
  explodedView,
  setExplodedView,
  selectedPart,
  setSelectedPart,
  showLayer,
  setShowLayer,
  cameraPreset,
  setCameraPreset,
}: ControlsProps) {
  const partDescriptions: { [key: string]: string } = {
    barrel: 'Mainspring Barrel - Stores mechanical energy that powers the watch. Typically provides 40+ hours of power reserve.',
    'center-wheel': 'Center Wheel - First wheel in the gear train. Completes one rotation per hour and drives the hour hand.',
    'third-wheel': 'Third Wheel - Intermediate gear that transfers power from center wheel to fourth wheel with proper gear ratio.',
    'fourth-wheel': 'Fourth Wheel - Completes one rotation per minute and drives the second hand. Connects to escape wheel.',
    'escape-wheel': 'Escape Wheel - Part of the escapement mechanism with 15 teeth. Releases energy in precise increments.',
    'pallet': 'Pallet Fork - Lever escapement with entry and exit pallets. Alternately locks and releases escape wheel teeth.',
    'balance': 'Balance Wheel - Oscillates at 28,800 beats per hour (4Hz). Acts as the timing heart of the watch.',
    'hairspring': 'Hairspring (Balance Spring) - Provides restoring force to balance wheel. Critical for accuracy.',
  }

  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
      {/* Title */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-auto">
        <h1 className="text-3xl font-bold text-white text-center drop-shadow-lg">
          Mechanical Watch Movement
        </h1>
        <p className="text-sm text-gray-300 text-center mt-1">
          Interactive 3D Visualization
        </p>
      </div>

      {/* Left Panel - Animation Controls */}
      <div className="absolute left-4 top-24 bg-black/70 backdrop-blur-sm rounded-lg p-4 w-64 pointer-events-auto">
        <h2 className="text-white font-bold mb-3 text-lg border-b border-gray-600 pb-2">
          Animation
        </h2>

        <div className="space-y-4">
          <div>
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`w-full px-4 py-2 rounded font-semibold transition-all ${
                isRunning
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              {isRunning ? '⏸ Pause' : '▶ Start'} Mechanism
            </button>
          </div>

          <div>
            <label className="text-white text-sm block mb-2">
              Speed: {speed.toFixed(1)}x
            </label>
            <input
              type="range"
              min="0.1"
              max="5"
              step="0.1"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full accent-blue-500"
            />
          </div>

          <div>
            <label className="text-white text-sm block mb-2">
              Exploded View: {explodedView.toFixed(1)}
            </label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={explodedView}
              onChange={(e) => setExplodedView(parseFloat(e.target.value))}
              className="w-full accent-purple-500"
            />
          </div>
        </div>
      </div>

      {/* Right Panel - Layer Controls */}
      <div className="absolute right-4 top-24 bg-black/70 backdrop-blur-sm rounded-lg p-4 w-64 pointer-events-auto">
        <h2 className="text-white font-bold mb-3 text-lg border-b border-gray-600 pb-2">
          Layers
        </h2>

        <div className="space-y-2">
          {[
            { value: 'all', label: 'All Components' },
            { value: 'mainspring', label: 'Mainspring' },
            { value: 'gear-train', label: 'Gear Train' },
            { value: 'escapement', label: 'Escapement' },
            { value: 'balance', label: 'Balance System' },
          ].map((layer) => (
            <button
              key={layer.value}
              onClick={() => setShowLayer(layer.value as any)}
              className={`w-full px-3 py-2 rounded text-sm font-medium transition-all ${
                showLayer === layer.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
              }`}
            >
              {layer.label}
            </button>
          ))}
        </div>

        <h2 className="text-white font-bold mt-6 mb-3 text-lg border-b border-gray-600 pb-2">
          Camera Presets
        </h2>

        <div className="space-y-2">
          {[
            { value: 'default', label: '🔄 Isometric' },
            { value: 'top', label: '⬆ Top View' },
            { value: 'side', label: '➡ Side View' },
            { value: 'detail', label: '🔍 Detail' },
          ].map((preset) => (
            <button
              key={preset.value}
              onClick={() => setCameraPreset(preset.value as any)}
              className={`w-full px-3 py-2 rounded text-sm font-medium transition-all ${
                cameraPreset === preset.value
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Panel - Part Information */}
      {selectedPart && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-sm rounded-lg p-4 w-[600px] pointer-events-auto">
          <div className="flex justify-between items-start mb-2">
            <h2 className="text-white font-bold text-xl">
              {selectedPart.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
            </h2>
            <button
              onClick={() => setSelectedPart(null)}
              className="text-gray-400 hover:text-white text-xl leading-none"
            >
              ✕
            </button>
          </div>
          <p className="text-gray-300 text-sm leading-relaxed">
            {partDescriptions[selectedPart]}
          </p>
        </div>
      )}

      {/* Instructions */}
      <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm rounded-lg p-3 pointer-events-auto">
        <p className="text-gray-300 text-xs space-y-1">
          <span className="block">🖱 <strong>Left Click + Drag:</strong> Rotate camera</span>
          <span className="block">🖱 <strong>Right Click + Drag:</strong> Pan camera</span>
          <span className="block">🖱 <strong>Scroll:</strong> Zoom in/out</span>
          <span className="block">🖱 <strong>Click parts:</strong> View details</span>
        </p>
      </div>

      {/* Technical Info */}
      <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm rounded-lg p-3 pointer-events-auto">
        <p className="text-gray-300 text-xs text-right space-y-1">
          <span className="block"><strong>Frequency:</strong> 28,800 BPH (4 Hz)</span>
          <span className="block"><strong>Power Reserve:</strong> 40+ hours</span>
          <span className="block"><strong>Type:</strong> Swiss Lever Escapement</span>
        </p>
      </div>
    </div>
  )
}
