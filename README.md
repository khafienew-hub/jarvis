# J.A.R.V.I.S. (Just A Rather Very Intelligent System)

> **Asisten Suara Holografik Berbasis Web & AI Desktop Controller**  
> Terinspirasi dari sistem kecerdasan buatan Mark VII Iron Man dengan antarmuka Three.js / GLSL reaktif, kendali suara Bahasa Indonesia & Inggris, serta arsitektur bridge multifungsi.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node: >=20](https://img.shields.io/badge/Node-%3E%3D20-brightgreen.svg)](https://nodejs.org)
[![React: 19](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev)
[![Vite: 8](https://img.shields.io/badge/Vite-8-646cff.svg)](https://vitejs.dev)

---

## 🌐 Bahasa Indonesia

### Gambaran Umum
J.A.R.V.I.S. adalah asisten suara berpenampilan antarmuka holografik futuristik yang berjalan langsung di browser dan terhubung ke komputer Anda. Ucapkan **"Hey Jarvis"** (atau tekan **Spasi**), maka Jarvis akan bangun, mendengarkan, menjawab dengan sintesis suara alami, dan mengeksekusi perintah nyata di desktop Anda (membuka aplikasi, mengontrol Spotify, Microsoft Word, pencarian web, otomasi sistem, dll).

### ✨ Fitur Unggulan
- **Antarmuka Reaktif 3D & Hologram:** Visualisasi Arc Reactor bertenaga Three.js + custom GLSL shader yang bereaksi terhadap audio, status sistem, dan gestur. Dilengkapi modul `model_3d_hologram.html` dan widget neon futuristik.
- **Dukungan Dua Mesin AI (Dual Engine):**
  - **Claude Code Engine (Agent SDK):** Menjalankan Claude Code CLI secara headless menggunakan langganan Anthropic Anda tanpa konfigurasi API key manual.
  - **OpenCode Engine (`bridge/opencode_engine.mjs`):** Menjalankan model AI lokal atau cloud (seperti 9Router / Auto fallback) secara fleksibel.
- **Bahasa Indonesia Native & Persona Sopan:** Dilengkapi prompt kepribadian khas Jarvis yang santun, memanggil pengguna dengan hormat (*"Tuan"* / *"Sir"*), jawaban ringkas, terarah, dan alami.
- **Pipeline Suara Multi-Tier:**
  - **Voice Activity Detection (VAD):** Deteksi hening lokal berbasis energi dengan dukungan *barge-in* (potong pembicaraan secara langsung).
  - **Speech-to-Text (STT):** ElevenLabs Scribe jika tersedia, atau Web Speech API bawaan Chrome/Edge yang stabil.
  - **Text-to-Speech (TTS):** Kokoro TTS lokal, ElevenLabs Cloud Voice, atau Browser Speech Synthesis dengan fallback otomatis.
- **Integrasi Kendali Komputer Nyata:** Integrasi MCP tools untuk mengoperasikan jendela desktop, navigasi web (Playwright), browser tab, media player, hingga aplikasi kantor.

---

### 🚀 Cara Menjalankan (Quick Start)

#### 1. Persyaratan Sistem
- **Node.js 20+** (Unduh dari [nodejs.org](https://nodejs.org))
- **Google Chrome atau Microsoft Edge** (Gunakan jendela browser asli, bukan embedded preview)
- **Opsional:** Claude Code CLI terpasang (`npm install -g @anthropic-ai/claude-code`) atau OpenCode CLI.

#### 2. Instalasi & Menjalankan
Buka terminal (PowerShell / Command Prompt):

```bash
# Clone repository
git clone https://github.com/khafienew-hub/jarvis.git
cd jarvis

# Install dependensi
npm install

# Jalankan face (frontend) dan brain (bridge) sekaligus
npm start
```

Untuk mengizinkan aksi nyata (mengontrol desktop, file, browser):
```bash
npm start -- --writes
```

Buka URL yang muncul di browser Chrome:
```
http://localhost:5173
```
Klik **INITIALISE**, izinkan akses mikrofon, lalu panggil: **"Hey Jarvis"**!

---

### ⌨️ Tombol Pintas (Controls)

| Tombol / Frasa | Fungsi |
|---|---|
| **"Hey Jarvis"** | Bangunkan asisten melalui suara |
| **Spasi (Space)** | Mulai bicara langsung tanpa wake word |
| **Bicara langsung** | Memotong perkataan Jarvis (*barge-in*) |
| **V** | Ganti jenis suara sintetis |
| **Escape** | Standby / batalkan perintah |
| **D** | Tampilkan panel live diagnostics audio & sistem |
| **T** | Uji coba audio (*self-test*) |

---

## 🇬🇧 English Documentation

### Architecture Overview

JARVIS operates as a split-process system:
```
  ┌─ Browser (The Face & Voice) ───────┐        ┌─ Bridge Server (The Brain & Hands) ─┐
  │  • Wake word ("Hey Jarvis")        │        │  Node.js · bridge/server.mjs        │
  │  • Local energy VAD + Barge-in     │   WS   │  Claude Agent SDK (Headless CLI)    │
  │  • Arc Reactor 3D (Three.js/GLSL)  │◄──────►│  or OpenCode Engine (bridge/opencode)│
  │  • Multi-tier STT & TTS pipeline   │  8787  │  MCP Server manager + Policy Gate   │
  │  • Neon HUD / Hologram Widget      │        │  Desktop & Browser automation       │
  └────────────────────────────────────┘        └─────────────────────────────────────┘
```

- **The Face (Browser):** Renders the holographic Iron Man interface in WebGL, detects microphone activity, handles speech synthesis, and enforces strict DOM sanitization (DOMPurify + CSP).
- **The Bridge (`bridge/server.mjs`):** A high-performance Node process hosting WebSocket & HTTP endpoints on port `8787`. Manages tool execution permissions, file roots, and communication with the AI core.

### Configuration (`.env.local` & Environment Variables)

#### Bridge Environment Variables
| Variable | Default | Purpose |
|---|---|---|
| `JARVIS_BRIDGE_PORT` | `8787` | Local WebSocket and HTTP communication port |
| `JARVIS_MODEL` | `claude-opus-5` (or `9router/auto`) | AI model used for reasoning |
| `JARVIS_ALLOW_WRITES` | `off` | Set to `1` to allow write/execution tools (`npm run bridge:writes`) |
| `JARVIS_MCP_SERVERS` | all | Comma-separated list of enabled MCP servers from `~/.claude.json` |
| `ELEVENLABS_API_KEY` | none | Enables ElevenLabs voice synthesis and Scribe transcription |

#### Frontend Settings (`.env.local`)
| Variable | Value | Description |
|---|---|---|
| `VITE_BACKEND` | `bridge` | Connects to the local Node bridge server |
| `VITE_BRIDGE_URL` | `ws://localhost:8787` | Bridge WebSocket endpoint |
| `VITE_TTS_ENGINE` | `system` / `kokoro` | Selects browser speech synthesis or local Kokoro |

---

## 🛠️ Security & Permissions

JARVIS implements a **default-deny** policy (`bridge/policy.mjs`) for effectful tools:
- In read-only mode, file access is restricted to `~/.jarvis/workspace` and safe temp paths.
- Running with `--writes` unlocks desktop actions, shell commands, and browser control for advanced workflows.
- SSRF protections on image/media proxy endpoints prevent metadata probing and local network scanning.

---

## 📄 License & Credits

Distributed under the **MIT License**. See `LICENSE` for details.
Audio clips in `public/audio/` are provided for demonstration purposes.
Developed with love by **khafienew-hub** & contributors.
