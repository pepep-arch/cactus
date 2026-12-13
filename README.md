<div align="center">

<img src="public/pwa-512x512.png" alt="Cactus Field" width="110" />

# 🌵 Cactus Field

**Offline-first Android AI Agent, On-Device Vision Scanner & Zero-AI Emergency Field Toolkit**

[![React](https://img.shields.io/badge/React-19-14b8a6?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Capacitor](https://img.shields.io/badge/Android-Capacitor_APK-1199ee?style=flat-square&logo=capacitor&logoColor=white)](https://capacitorjs.com/)
[![Cactus 4.0](https://img.shields.io/badge/On--Device-Cactus_4.0_WASM-10b981?style=flat-square)](https://huggingface.co/Cactus-Compute)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b?style=flat-square)](LICENSE)

*Runs 100% privately on Android with zero cloud dependency — powered by Cactus 4.0 WebAssembly models, Shizuku phone automation, and a 226-protocol offline survival library.*

</div>

---

## ✨ Highlights

### 🤖 Offline AI Agent & Memories
- **On-Device Tool Routing (`Needle 3`)** & **16 kHz PCM Voice Capture (`Whistle`)** running locally in WebAssembly.
- **Offline Memories**: Persistent facts across *Personal*, *Preferences*, *Projects*, and *Routines* (auto-saves `"Remember that..."`).
- **Local Vault**: Notes, checklists, countdown timers with Web Audio alerts, and structured task/expense records in IndexedDB.
- **Optional Cloud Fallback**: Bring-your-own Gemini API key (stored strictly on-device) for open-ended chat, live news briefings, and multi-step UI planning when online.

### 📱 Shizuku / Termux Android Automation
- Connects to a local Termux bridge (`127.0.0.1:8787`) powered by **Shizuku (`rish`)** — no root required.
- Launch apps, capture live screenshots, toggle Wi-Fi / Bluetooth / DND / Hardware Torch, adjust volume, read notifications, fetch live RSS news, and run multi-step UI-tree automations.

### 👁️ Offline Vision Scanner (`Mirage`)
- On-device object detection, segmentation overlays, and OCR from your phone camera, gallery, or live Shizuku screen captures.

### 🚨 Zero-AI Emergency & 226-Tip Field Library
- **100% Deterministic & Offline** — zero AI generation in life-safety protocols.
- **Swipe-to-SOS** (`112` + GPS Plus Code SMS), Hardware Torch, SOS Strobe, Siren, and 110 BPM CPR Metronome.
- **226 Verified Protocols** adapted from public WHO–ICRC BEC, U.S. Army FM 3-05.70, NDMA, and Red Cross guides with checkable steps, inline timers, 6 offline diagrams, **ABCDE + SAMPLE Medical Checkup Wizard**, and an **Offline ICE & Medical Reports Vault**.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Motion |
| **On-Device AI** | Cactus 4.0 WASM (`mirage.cact`, `whistle.cact`, `needle3.cact`) |
| **Android APK** | Capacitor + GitHub Actions CI (`.github/workflows/build-apk.yml`) |
| **Device Bridge** | Local Termux Python HTTP Server + Shizuku (`rish`) + Termux:API |
| **Storage** | IndexedDB + Service Worker PWA precaching |

---

## 🚀 Development

```bash
npm install
npm run lint   # TypeScript strict check
npm test       # 6 unit test suites (23 tests)
npm run build  # Production bundle
```

---

## ⚠️ Privacy & Safety
- All memories, notes, medical reports, ICE details, and optional API keys stay strictly on your device.
- Emergency guides are reference summaries adapted from public WHO–ICRC, FM 3-05.70, NDMA, and Red Cross materials. Always call local emergency services (`112`) in life-threatening emergencies.

## 📄 License
Licensed under the [MIT License](LICENSE).
