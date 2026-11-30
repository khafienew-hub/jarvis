import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../store'

export function NeonShellWidget() {
  const activeTool = useStore((s) => s.activeTool)
  const activeToolCmd = useStore((s) => s.activeToolCmd)
  const phase = useStore((s) => s.phase)

  // Aktif jika tool sedang shell/bash/command atau phase tooling
  const isShellActive =
    activeTool &&
    (activeTool.toLowerCase().includes('shell') ||
      activeTool.toLowerCase().includes('bash') ||
      activeTool.toLowerCase().includes('cmd') ||
      activeTool.toLowerCase().includes('exec') ||
      phase === 'tooling')

  const [hexData, setHexData] = useState<string[]>([])

  useEffect(() => {
    if (!isShellActive) return
    const interval = setInterval(() => {
      const randomHex = Array.from({ length: 4 }, () =>
        '0x' + Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0')
      ).join('  ')
      setHexData((prev) => [randomHex, ...prev.slice(0, 3)])
    }, 280)
    return () => clearInterval(interval)
  }, [isShellActive])

  return (
    <AnimatePresence>
      {isShellActive && (
        <motion.div
          className="neon-shell-container"
          initial={{ opacity: 0, x: 80, scale: 0.92 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 80, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        >
          {/* Cyberpunk Neon Glow Shell Box */}
          <div className="neon-box">
            {/* Corner HUD Accents */}
            <span className="neon-corner top-left" />
            <span className="neon-corner top-right" />
            <span className="neon-corner bottom-left" />
            <span className="neon-corner bottom-right" />

            {/* Neon Scanning Laser Line */}
            <div className="neon-scanline" />

            {/* Header */}
            <div className="neon-header">
              <div className="neon-title-group">
                <span className="neon-status-dot" />
                <span className="neon-title">SHELL PROTOCOL // LIVE</span>
              </div>
              <span className="neon-tag">POWERSHELL</span>
            </div>

            {/* Execution Command Line */}
            <div className="neon-terminal">
              <div className="neon-prompt-row">
                <span className="neon-prompt-sym">❯</span>
                <span className="neon-cmd">
                  {activeToolCmd || (activeTool ? `${activeTool.replace(/[_-]/g, ' ')} running...` : 'executing script...')}
                </span>
                <span className="neon-cursor">█</span>
              </div>

              {/* Hex Telemetry Feed */}
              <div className="neon-hex-stream">
                {hexData.map((line, idx) => (
                  <div key={idx} className="neon-hex-line">
                    <span className="neon-hex-addr">[{idx * 16}]</span> {line}
                  </div>
                ))}
              </div>
            </div>

            {/* Equalizer Frequency Wave */}
            <div className="neon-wave-row">
              <span className="neon-wave-bar" style={{ animationDelay: '0.0s' }} />
              <span className="neon-wave-bar" style={{ animationDelay: '0.15s' }} />
              <span className="neon-wave-bar" style={{ animationDelay: '0.3s' }} />
              <span className="neon-wave-bar" style={{ animationDelay: '0.08s' }} />
              <span className="neon-wave-bar" style={{ animationDelay: '0.22s' }} />
              <span className="neon-wave-bar" style={{ animationDelay: '0.12s' }} />
              <span className="neon-wave-bar" style={{ animationDelay: '0.28s' }} />
              <span className="neon-wave-bar" style={{ animationDelay: '0.18s' }} />
              <span className="neon-wave-bar" style={{ animationDelay: '0.05s' }} />
              <span className="neon-wave-bar" style={{ animationDelay: '0.25s' }} />
              <span className="neon-wave-bar" style={{ animationDelay: '0.14s' }} />
              <span className="neon-wave-bar" style={{ animationDelay: '0.32s' }} />
            </div>

            {/* Footer Telemetry */}
            <div className="neon-footer">
              <span className="neon-telemetry-text">I/O: PIPE ACTIVE</span>
              <span className="neon-telemetry-text">STATUS: NOMINAL</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
