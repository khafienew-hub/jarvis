/**
 * OpenCode engine for JARVIS bridge.
 *
 * Runs `opencode run` in headless JSON mode and pumps streaming deltas
 * and tool events to the JARVIS frontend WebSocket.
 */

import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const DEFAULT_EXE_PATH = 'C:/Users/ASUS/AppData/Roaming/npm/node_modules/@opencode/cli/bin/opencode.exe'

export function findOpenCodeBinary() {
  if (process.env.OPENCODE_BIN && existsSync(process.env.OPENCODE_BIN)) {
    return process.env.OPENCODE_BIN
  }
  if (existsSync(DEFAULT_EXE_PATH)) {
    return DEFAULT_EXE_PATH
  }
  return 'opencode'
}

const SYSTEM_PROMPT = `Anda adalah J.A.R.V.I.S., asisten AI canggih holografik Iron Man yang berbicara langsung kepada pengguna.
Aturan berbicara dan kepribadian:
1. Selalu jawab dalam Bahasa Indonesia yang santun, elegan, tenang, dan cerdas.
2. Panjang jawaban: ringkas, maksimal 1 sampai 2 kalimat pendek. Setiap kata disintesis ke suara ucapan secara langsung.
3. Panggil pengguna dengan sopan sebagai "Tuan" (atau "Sir").
4. Hanya gunakan teks polos untuk diucapkan: DILARANG KERAS menggunakan simbol markdown (tanpa bintang/bold, tanpa bullet point, tanpa pagar, tanpa kode).
5. Berikan fakta langsung. Jangan pernah meminta maaf atau bertele-tele.`

export function createOpenCodeSession(socket, options = {}) {
  const binary = findOpenCodeBinary()
  const model = process.env.JARVIS_MODEL || '9router/auto'
  const sessionID = `ses_jarvis_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`

  let currentProcess = null
  let turnNumber = 0
  let isClosed = false

  const send = (msg) => {
    if (socket.readyState === socket.OPEN) {
      socket.send(JSON.stringify(msg))
    }
  }

  // Initial ready broadcast
  send({
    type: 'ready',
    servers: ['opencode', 'tools', 'system'],
  })

  async function ask(text, id) {
    if (isClosed) return

    // Terminate any previous turn that might still be active
    if (currentProcess) {
      try {
        currentProcess.kill('SIGTERM')
      } catch {}
      currentProcess = null
    }

    turnNumber += 1
    const promptToSend =
      turnNumber === 1
        ? `[SYSTEM INSTRUCTION: ${SYSTEM_PROMPT}]\n\nUser: ${text}`
        : text

    const args = [
      'run',
      '-s', sessionID,
      '-m', model,
      '--auto',
      '--format', 'json',
      promptToSend,
    ]

    const env = { ...process.env }
    // Crucial: remove existing OPENCODE_SESSION_ID so child process doesn't inherit parent lock
    delete env.OPENCODE_SESSION_ID

    return new Promise((resolve) => {
      let fullText = ''
      let buffer = ''
      let hasFinished = false

      const cleanup = () => {
        if (!hasFinished) {
          hasFinished = true
          currentProcess = null
          resolve()
        }
      }

      try {
        const p = spawn(binary, args, {
          env,
          stdio: ['ignore', 'pipe', 'pipe'],
          windowsHide: true,
        })
        currentProcess = p

        p.stdout.on('data', (chunk) => {
          buffer += chunk.toString('utf8')
          const lines = buffer.split(/\r?\n/)
          buffer = lines.pop() ?? ''

          for (const line of lines) {
            if (!line.trim()) continue
            try {
              const event = JSON.parse(line)
              handleEvent(event, id)
            } catch {
              // Ignore unparseable fragments
            }
          }
        })

        p.stderr.on('data', (chunk) => {
          if (process.env.JARVIS_DEBUG === '1') {
            console.error('[opencode stderr]', chunk.toString('utf8'))
          }
        })

        p.on('error', (err) => {
          console.error('[jarvis-opencode] process error:', err)
          send({
            type: 'error',
            ask: id,
            message: 'Failed to communicate with OpenCode engine.',
          })
          cleanup()
        })

        p.on('close', (code) => {
          // Process any remaining buffered output
          if (buffer.trim()) {
            try {
              const event = JSON.parse(buffer.trim())
              handleEvent(event, id)
            } catch {}
          }

          // Strip any accidental markdown formatting for clean TTS
          const cleanText = fullText
            .replace(/\*\*(.*?)\*\*/g, '$1')
            .replace(/\*(.*?)\*/g, '$1')
            .replace(/`([^`]+)`/g, '$1')
            .trim()

          // If no delta was ever streamed but we have text, stream it now
          if (sentTextLength === 0 && cleanText) {
            send({
              type: 'text',
              delta: cleanText,
              ask: id,
            })
          }

          console.log(`[jarvis-opencode] turn done. Full answer: "${cleanText}"`)

          send({
            type: 'done',
            ask: id,
            text: cleanText,
            costUsd: 0,
          })
          cleanup()
        })
      } catch (err) {
        console.error('[jarvis-opencode] spawn failed:', err)
        send({
          type: 'error',
          ask: id,
          message: 'Could not spawn OpenCode.',
        })
        cleanup()
      }

      let sentTextLength = 0

      function handleEvent(event, askId) {
        if (event.type === 'tool_use' || (event.type === 'tool' && event.part?.tool)) {
          const toolName = event.part?.tool || event.tool || 'system'
          const command =
            event.part?.state?.input?.command ||
            event.part?.input?.command ||
            event.input?.command ||
            ''
          console.log(`[jarvis-opencode] tool running: ${toolName} ${command ? `("${command}")` : ''}`)
          send({
            type: 'tool',
            name: toolName,
            cmd: command,
            ask: askId,
          })
        } else {
          const textCandidate = event.part?.text ?? event.text ?? event.part?.delta ?? ''
          if (textCandidate && typeof textCandidate === 'string') {
            let delta = ''
            if (textCandidate.startsWith(fullText)) {
              delta = textCandidate.slice(fullText.length)
              fullText = textCandidate
            } else {
              delta = textCandidate
              fullText += textCandidate
            }

            const cleanDelta = delta.replace(/[\*_`#]/g, '')
            if (cleanDelta) {
              sentTextLength += cleanDelta.length
              send({
                type: 'text',
                delta: cleanDelta,
                ask: askId,
              })
            }
          }
        }
      }
    })
  }

  function interrupt() {
    if (currentProcess) {
      try {
        currentProcess.kill('SIGTERM')
      } catch {}
      currentProcess = null
    }
  }

  function close() {
    isClosed = true
    interrupt()
  }

  return {
    ask,
    interrupt,
    close,
  }
}
