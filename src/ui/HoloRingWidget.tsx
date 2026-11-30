import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '../store'

export function HoloRingWidget() {
  const level = useStore((s) => s.level)
  const phase = useStore((s) => s.phase)
  const [rotation, setRotation] = useState(0)

  useEffect(() => {
    let frameId: number
    const animate = () => {
      setRotation((prev) => (prev + 0.35) % 360)
      frameId = requestAnimationFrame(animate)
    }
    frameId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameId)
  }, [])

  // Audio responsive scale
  const pulseScale = 1 + level * 0.28
  const glowIntensity = Math.min(1, 0.4 + level * 1.5)

  return (
    <div className="holo-ring-container" aria-hidden="true">
      {/* Outer Rotating HUD Compass Ring */}
      <div
        className="holo-ring outer-ring"
        style={{
          transform: `rotate(${rotation}deg)`,
          opacity: 0.65 + level * 0.35,
        }}
      >
        <div className="holo-ring-notch n-0" />
        <div className="holo-ring-notch n-90" />
        <div className="holo-ring-notch n-180" />
        <div className="holo-ring-notch n-270" />
      </div>

      {/* Counter-Rotating Middle Ring */}
      <div
        className="holo-ring middle-ring"
        style={{
          transform: `rotate(-${rotation * 1.6}deg) scale(${pulseScale})`,
          borderColor: `rgba(0, 240, 255, ${glowIntensity})`,
        }}
      >
        <span className="holo-tick t-1" />
        <span className="holo-tick t-2" />
        <span className="holo-tick t-3" />
        <span className="holo-tick t-4" />
      </div>

      {/* Top Telemetry Header */}
      <div className="holo-telemetry">
        <div className="holo-stat-row">
          <span className="holo-label">MARK VII // CORE</span>
          <span className="holo-val">{phase.toUpperCase()}</span>
        </div>
        <div className="holo-stat-row">
          <span className="holo-label">FREQ SYNC</span>
          <span className="holo-val">{(level * 100).toFixed(1)}%</span>
        </div>
        <div className="holo-stat-row">
          <span className="holo-label">ARC FLUX</span>
          <span className="holo-val">{(98.2 + level * 5.4).toFixed(1)} MW</span>
        </div>
      </div>

      {/* Cyber Waveform Bars */}
      <div className="holo-bars">
        {Array.from({ length: 9 }).map((_, i) => {
          const height = Math.max(4, Math.sin(rotation * 0.1 + i) * 12 + level * 28 + 6)
          return (
            <motion.span
              key={i}
              className="holo-bar"
              animate={{ height }}
              transition={{ duration: 0.08, ease: 'linear' }}
            />
          )
        })}
      </div>
    </div>
  )
}
