/**
 * Gestro — Application Entry Point
 * 
 * Orchestrates initialization:
 *   1. Inject demo pages
 *   2. Initialize gesture engine (MediaPipe)
 *   3. Wire up gesture mapper
 *   4. Boot UI controller
 *   5. Handle splash screen
 */

(function () {
    'use strict';

    // ── DOM Elements ──
    const splashScreen = document.getElementById('splash-screen');
    const startBtn = document.getElementById('btn-start');
    const appContainer = document.getElementById('app');
    const pagesContainer = document.getElementById('pages-container');
    const webcamVideo = document.getElementById('webcam');

    // ── App State ──
    let engine = null;
    let mapper = null;
    let ui = null;

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Boot Sequence
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    /**
     * Phase 1: Initialize demo pages (no camera needed).
     */
    function initPages() {
        DemoPages.init(pagesContainer);
    }

    /**
     * Phase 2: Start gesture engine and wire everything up.
     */
    async function startGestureSystem() {
        try {
            // Create engine
            engine = new GestureEngine();
            mapper = new GestureMapper(engine);
            ui = new UIController(engine, mapper);

            // Show the app
            splashScreen.style.opacity = '0';
            splashScreen.style.transition = 'opacity 0.5s ease';
            setTimeout(() => {
                splashScreen.classList.add('hidden');
                appContainer.classList.remove('hidden');
                appContainer.style.animation = 'splashFadeIn 0.5s ease';
            }, 500);

            // Start the engine (requests camera permission)
            await engine.init(webcamVideo);

            console.log('[Gestro] ✅ System initialized successfully');
            logSystemInfo();

        } catch (err) {
            console.error('[Gestro] ❌ Initialization failed:', err);
            handleInitError(err);
        }
    }

    /**
     * Handle camera/init errors gracefully.
     */
    function handleInitError(err) {
        // Still show the app, but with an error status
        splashScreen.classList.add('hidden');
        appContainer.classList.remove('hidden');

        const statusEl = document.getElementById('gesture-status');
        const statusText = document.querySelector('.gesture-status__text');

        statusEl.className = 'gesture-status gesture-status--error';
        statusText.textContent = 'Camera unavailable';

        // Show a helpful message
        const msg = document.createElement('div');
        msg.style.cssText = `
      position: fixed;
      bottom: 90px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(244, 114, 182, 0.1);
      border: 1px solid rgba(244, 114, 182, 0.3);
      border-radius: 12px;
      padding: 12px 24px;
      color: #f472b6;
      font-size: 0.85rem;
      z-index: 500;
      text-align: center;
      max-width: 400px;
      backdrop-filter: blur(12px);
    `;
        msg.innerHTML = `
      <strong>Camera access required.</strong><br/>
      Please allow webcam access and reload.<br/>
      You can still use <kbd style="background:#28233d;padding:2px 6px;border-radius:4px;font-size:0.8em;">keyboard shortcuts</kbd> (press <kbd style="background:#28233d;padding:2px 6px;border-radius:4px;font-size:0.8em;">?</kbd> for help).
    `;
        document.body.appendChild(msg);

        setTimeout(() => { msg.style.opacity = '0.8'; }, 3000);
    }

    /**
     * Log system info to console.
     */
    function logSystemInfo() {
        console.log('%c[Gestro] System Info', 'color: #a78bfa; font-weight: bold');
        console.log(`  Browser: ${navigator.userAgent.split(' ').pop()}`);
        console.log(`  Screen:  ${window.innerWidth}×${window.innerHeight}`);
        console.log(`  MediaPipe Hands: maxHands=${Config.mediapipe.maxNumHands}, complexity=${Config.mediapipe.modelComplexity}`);
        console.log(`  Gestures: swipe, pinch, open-palm, pointing`);
        console.log(`  Keyboard fallback: Arrow keys, +/-, C, G, ?`);
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Event Listeners
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    // Splash → Start
    startBtn.addEventListener('click', () => {
        startBtn.disabled = true;
        startBtn.innerHTML = '<span>Starting…</span>';
        startGestureSystem();
    });

    // Allow Enter key to start too
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !splashScreen.classList.contains('hidden')) {
            startBtn.click();
        }
    });

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Initialize
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    initPages();
    console.log('[Gestro] 🚀 Ready. Click "Enable Camera & Start" to begin.');
})();
