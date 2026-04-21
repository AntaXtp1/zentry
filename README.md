# ⚡ ZENTRY — Your AI-Powered Life Hub

A sleek, feature-rich productivity web app powered by OpenRouter / NVIDIA NIM AI.

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run dev server
npm run dev

# 3. Open in browser
# → http://localhost:3000
```

## ✨ Features

| Feature | Description |
|---|---|
| 💬 **ARIA Chat** | Streaming AI chat — OpenRouter or NVIDIA NIM, model selector, multi-conversation history |
| 📅 **Reminders** | Add/edit/delete reminders with categories, repeat, browser push notifications |
| 💰 **Finance** | Track income/expense, savings goals with progress bars, monthly breakdown |
| ⏰ **Alarm** | Multi-alarm with 4 synthesized sounds, day-repeat, Service Worker background support |
| ⚔️ **Quests** | Gamified daily habits — XP system, levels, streak tracking, achievements, templates |
| ☀️ **Daily Vibe** | Live clock, mood tracker, daily quotes, tips, fun facts, Pomodoro timer |
| ⚙️ **Settings** | User name, AI name, API key, model selector, notification toggle |

## 🔑 Getting an API Key (FREE)

### Option A: OpenRouter (Recommended)
1. Go to → https://openrouter.ai/keys
2. Create account (free)
3. Generate API key (`sk-or-v1-...`)
4. In ZENTRY Settings → paste key → select provider "OpenRouter"
5. Pick any **:free** model (Llama 3.1, Gemma 2, Mistral, etc.)

### Option B: NVIDIA NIM
1. Go to → https://integrate.api.nvidia.com/
2. Create NVIDIA account
3. Generate API key (`nvapi-...`)
4. In ZENTRY Settings → paste key → select provider "NVIDIA NIM"

## ⏰ Alarm System Details

Alarms work via:
- **Web Audio API** — synthesized sounds (no files needed)
- **Service Worker** (`/public/sw.js`) — browser notifications even when in another tab
- **Background check** — alarm checker runs every 30 seconds

For alarm sound to work outside the browser tab, you need to:
1. Allow browser notifications when prompted
2. Keep the browser open (not fully closed)

## 🔧 Tech Stack

- **React 18 + Vite** — Frontend
- **Zustand** — State management with localStorage persistence
- **Tailwind CSS** — Glassmorphism dark UI
- **Web Audio API** — Alarm sounds (synthesized)
- **Service Worker** — Background notifications
- **OpenRouter / NVIDIA NIM** — AI (user provides own key)
- **date-fns** — Date formatting
- **lucide-react** — Icons

## 📁 Project Structure

```
zentry/
├── public/
│   ├── sw.js           ← Service Worker (alarm notifications)
│   └── favicon.svg
├── src/
│   ├── App.jsx         ← Root layout + alarm overlay
│   ├── main.jsx
│   ├── index.css       ← Tailwind + custom glass styles
│   ├── store/
│   │   └── useStore.js ← Zustand store (all state + persistence)
│   ├── lib/
│   │   ├── ai.js       ← OpenRouter + NVIDIA NIM API
│   │   └── audio.js    ← Web Audio alarm system + SW bridge
│   └── components/
│       ├── Sidebar.jsx
│       ├── AlarmOverlay.jsx
│       └── views/
│           ├── ChatView.jsx
│           ├── ReminderView.jsx
│           ├── FinanceView.jsx
│           ├── AlarmView.jsx
│           ├── QuestView.jsx
│           ├── VibeView.jsx
│           └── SettingsView.jsx
```

## 🛠 Customization

- **AI Name**: Settings → AI name (default: "ARIA")
- **Your Name**: Settings → Your name
- **Add templates**: Edit `QUEST_TEMPLATES` in `QuestView.jsx`
- **Add quotes**: Edit `QUOTES` array in `VibeView.jsx`
- **Currency**: Change `IDR` to your currency in `FinanceView.jsx`

## 🌐 Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# That's it!
```

## 💡 Notes

- All data stored in **browser localStorage** — no backend needed
- API keys stored locally, **never sent to any server** except AI providers
- Alarm sounds use **Web Audio API** — no external audio files
- Works fully **offline** except for AI chat

---

Made with 💜 by ZENTRY
