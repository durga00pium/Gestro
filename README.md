# Gestro — Hand Gesture Website Navigation

> Control website navigation using hand gestures captured via your webcam. Runs entirely in-browser with zero backend dependencies.

## ✨ Features

| Gesture | Action | Description |
|---------|--------|-------------|
| 👈👉 Swipe | Navigate pages | Wave your hand left/right to switch between pages |
| 👌 Pinch | Zoom in/out | Bring thumb & index finger together or apart |
| 👋 Open Palm | Scroll | Show your open palm, move up/down to scroll |
| 👆 Point | Select/Click | Extend index finger to move cursor; hold to click |

### Additional Features
- **Real-time hand skeleton overlay** on screen
- **Privacy-first**: All processing happens locally, no data leaves your device
- **Keyboard fallback**: Full keyboard/mouse controls for accessibility
- **Cross-browser**: Chrome, Edge, Firefox supported
- **Zero dependencies**: No npm, no build step — just open and run

## 🏗️ Architecture

```
index.html          ← Entry point
css/
  index.css         ← Design system & core styles
  overlay.css       ← Gesture overlay styles
  demo-pages.css    ← Demo page content styles
js/
  config.js         ← Central configuration (thresholds, timing)
  gesture-engine.js ← MediaPipe Hands wrapper & gesture classifier
  gesture-mapper.js ← Maps gestures → DOM actions
  ui-controller.js  ← Visual feedback (overlay, cursor, labels)
  demo-pages.js     ← Demo page content generator
  app.js            ← Application orchestrator
```

### Data Flow
```
Camera → MediaPipe Hands → GestureEngine (classify) → GestureMapper (act) → UIController (feedback)
```

## 🚀 Quick Start

### Local Development
1. Clone or download this repository
2. Serve with any static file server:
   ```bash
   # Python
   python -m http.server 8000

   # Node.js
   npx serve .

   # VS Code
   # Install "Live Server" extension → Right-click index.html → "Open with Live Server"
   ```
3. Open `http://localhost:8000` in Chrome, Edge, or Firefox
4. Click "Enable Camera & Start"
5. Allow webcam access when prompted

> ⚠️ **HTTPS required in production.** Camera access requires a secure context (HTTPS or localhost).

### Keyboard Shortcuts
| Key | Action |
|-----|--------|
| `←` `→` | Navigate pages |
| `↑` `↓` | Scroll up/down |
| `+` `-` | Zoom in/out |
| `0` | Reset zoom |
| `C` | Toggle camera view |
| `G` | Toggle gesture overlay |
| `?` | Show keyboard help |

## 🌐 Deployment

### GitHub Pages
1. Create a new GitHub repository
2. Push all files to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Gestro app"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/gestro.git
   git push -u origin main
   ```
3. Go to **Settings → Pages → Source → Deploy from branch → `main` / `/ (root)`**
4. Your app will be live at `https://YOUR_USERNAME.github.io/gestro/`

### Netlify
1. Drag and drop the project folder to [Netlify Drop](https://app.netlify.com/drop)
2. Done — instant HTTPS deployment

### Vercel
```bash
npx -y vercel --prod
```

## 🔧 Configuration

Edit `js/config.js` to tune gesture sensitivity:

```javascript
Config.gestures.swipe.minDistance = 0.15;    // Swipe trigger distance (0–1)
Config.gestures.pinch.closeThreshold = 0.045; // Pinch close sensitivity
Config.gestures.scroll.speed = 8;             // Scroll speed multiplier
Config.gestures.point.dwellTime = 800;        // ms to hold before clicking
```

## 🧰 Technology Stack

- **[MediaPipe Hands](https://google.github.io/mediapipe/solutions/hands)** — Google's hand tracking ML model
- **Vanilla JavaScript** — No frameworks, no build step
- **CSS Custom Properties** — Design system with dark theme
- **Web APIs** — Camera, Canvas, requestAnimationFrame

## 📋 Browser Compatibility

| Browser | Status |
|---------|--------|
| Chrome 90+ | ✅ Full support |
| Edge 90+ | ✅ Full support |
| Firefox 80+ | ✅ Supported (WebGL backend) |
| Safari 15+ | ⚠️ Partial (MediaPipe WASM may be slower) |

## 📄 License

MIT License — Use freely for any purpose.
