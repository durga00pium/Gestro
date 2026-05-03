/**
 * Gestro — UI Controller (v3 — Premium Visuals + Reliable Clicking)
 * 
 * Major improvements:
 * - Modern gradient hand skeleton with glowing fingertips
 * - Hover highlighting on interactive elements under cursor
 * - SVG dwell progress ring for click feedback
 * - Cursor trail particles
 * - Reliable click dispatch with visual confirmation
 */

class UIController {
    constructor(engine, mapper) {
        this.engine = engine;
        this.mapper = mapper;

        this.$ = {
            overlay: document.getElementById('gesture-overlay'),
            handCanvas: document.getElementById('hand-canvas'),
            gestureLabel: document.getElementById('gesture-label'),
            cursorDot: document.getElementById('cursor-dot'),
            zoomIndicator: document.getElementById('zoom-indicator'),
            zoomLevel: document.getElementById('zoom-level'),
            swipeLeft: document.getElementById('swipe-left-indicator'),
            swipeRight: document.getElementById('swipe-right-indicator'),
            camPip: document.getElementById('cam-pip'),
            camCanvas: document.getElementById('cam-canvas'),
            webcam: document.getElementById('webcam'),
            gestureStatus: document.getElementById('gesture-status'),
            statusText: document.querySelector('.gesture-status__text'),
            pagesContainer: document.getElementById('pages-container'),
            navButtons: document.querySelectorAll('.nav-btn'),
            btnToggleCam: document.getElementById('btn-toggle-cam'),
            btnToggleOverlay: document.getElementById('btn-toggle-overlay'),
            btnClosePip: document.getElementById('btn-close-pip'),
            keyboardHelp: document.getElementById('keyboard-help'),
            debugPanel: document.getElementById('debug-panel'),
            theaterMode: null, // Will be found after page injection
            theaterIframe: null,
            theaterTitle: null,
            btnCloseTheater: null,
            theaterPlayer: null,
            theaterInteraction: null,
            theaterProgressGhost: null,
        };

        this._ytPlayer = null;
        this._currentVideoUrl = '';

        this._handCtx = this.$.handCanvas.getContext('2d');
        this._camCtx = this.$.camCanvas.getContext('2d');

        // State
        this._overlayVisible = true;
        this._camVisible = true;
        this._gestureLabelTimer = null;
        this._zoomTimer = null;
        this._swipeTimer = null;

        // Hover tracking
        this._lastHoveredElement = null;

        // Cursor trail
        this._trailThrottle = 0;

        // Dwell ring element
        this._dwellRing = null;

        this._init();
    }

    _init() {
        this._resizeCanvases();
        window.addEventListener('resize', () => this._resizeCanvases());
        this._createDwellRing();
        this._bindEngineEvents();
        this._bindMapperCallbacks();
        this._bindUIControls();
        this._bindKeyboard();
    }

    _resizeCanvases() {
        this.$.handCanvas.width = window.innerWidth;
        this.$.handCanvas.height = window.innerHeight;
        const pipRect = this.$.camPip.getBoundingClientRect();
        if (pipRect.width > 0) {
            this.$.camCanvas.width = pipRect.width;
            this.$.camCanvas.height = pipRect.height;
        }
    }

    /** Create the SVG dwell progress ring */
    _createDwellRing() {
        this._dwellRing = document.createElement('div');
        this._dwellRing.className = 'dwell-ring hidden';
        this._dwellRing.innerHTML = `
      <svg viewBox="0 0 48 48">
        <defs>
          <linearGradient id="dwellGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#a78bfa"/>
            <stop offset="50%" stop-color="#6366f1"/>
            <stop offset="100%" stop-color="#34d399"/>
          </linearGradient>
        </defs>
        <circle class="dwell-bg" cx="24" cy="24" r="22"/>
        <circle class="dwell-progress" cx="24" cy="24" r="22"/>
      </svg>
    `;
        document.body.appendChild(this._dwellRing);
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Engine Events → Visual Feedback
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    _bindEngineEvents() {
        this.engine.on('landmarks', (data) => this._drawLandmarks(data.landmarks));
        this.engine.on('status', (data) => this._updateStatus(data.state, data.message));
        this.engine.on('debug', (data) => this._updateDebugPanel(data));
        this.engine.on('camerasDiscovered', (data) => this._populateCameraSelector(data.cameras));
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Modern Hand Drawing
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    _drawLandmarks(multiLandmarks) {
        this._handCtx.clearRect(0, 0, this.$.handCanvas.width, this.$.handCanvas.height);
        this._camCtx.clearRect(0, 0, this.$.camCanvas.width, this.$.camCanvas.height);
        if (!multiLandmarks || !this._overlayVisible) return;

        for (const landmarks of multiLandmarks) {
            this._drawModernHand(this._handCtx, landmarks, this.$.handCanvas.width, this.$.handCanvas.height, true);
            if (this._camVisible) {
                this._drawModernHand(this._camCtx, landmarks, this.$.camCanvas.width, this.$.camCanvas.height, false);
            }
        }
    }

    /** Draw a premium hand skeleton with gradients and glow */
    _drawModernHand(ctx, landmarks, w, h, mirror) {
        const lm = landmarks.map(p => ({
            x: mirror ? (1 - p.x) * w : p.x * w,
            y: p.y * h,
            z: p.z || 0,
        }));

        // Finger groups for gradient drawing
        const fingers = [
            [0, 1, 2, 3, 4],         // thumb
            [0, 5, 6, 7, 8],         // index
            [5, 9, 10, 11, 12],      // middle (from index base)
            [9, 13, 14, 15, 16],     // ring
            [13, 17, 18, 19, 20],    // pinky
            [0, 17],                  // palm base
        ];

        // ── Draw connections with gradient ──
        for (const finger of fingers) {
            for (let i = 0; i < finger.length - 1; i++) {
                const a = lm[finger[i]];
                const b = lm[finger[i + 1]];

                const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
                grad.addColorStop(0, 'rgba(139, 92, 246, 0.5)');
                grad.addColorStop(1, 'rgba(99, 102, 241, 0.35)');

                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = grad;
                ctx.lineWidth = 2.5;
                ctx.lineCap = 'round';
                ctx.stroke();
            }
        }

        // ── Draw palm fill ──
        const palmPoints = [lm[0], lm[5], lm[9], lm[13], lm[17]];
        ctx.beginPath();
        ctx.moveTo(palmPoints[0].x, palmPoints[0].y);
        for (let i = 1; i < palmPoints.length; i++) {
            ctx.lineTo(palmPoints[i].x, palmPoints[i].y);
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(139, 92, 246, 0.06)';
        ctx.fill();

        // ── Draw joints ──
        for (let i = 0; i < lm.length; i++) {
            const p = lm[i];
            const isTip = [4, 8, 12, 16, 20].includes(i);
            const isBase = [0, 5, 9, 13, 17].includes(i);

            if (isTip) {
                // Glowing fingertip
                const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 12);
                glow.addColorStop(0, 'rgba(167, 139, 250, 0.8)');
                glow.addColorStop(0.5, 'rgba(167, 139, 250, 0.15)');
                glow.addColorStop(1, 'transparent');
                ctx.beginPath();
                ctx.arc(p.x, p.y, 12, 0, Math.PI * 2);
                ctx.fillStyle = glow;
                ctx.fill();

                // Solid tip dot
                ctx.beginPath();
                ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
                ctx.fillStyle = '#a78bfa';
                ctx.fill();
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.lineWidth = 1;
                ctx.stroke();
            } else if (isBase) {
                // Base joint
                ctx.beginPath();
                ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(99, 102, 241, 0.6)';
                ctx.fill();
            } else {
                // Mid joint
                ctx.beginPath();
                ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(139, 92, 246, 0.45)';
                ctx.fill();
            }
        }
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Debug Panel
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    _updateDebugPanel(data) {
        if (!Config.debug || !this.$.debugPanel) return;

        const fingerNames = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
        const fingerEmojis = ['👍', '☝️', '🖕', '💍', '🤙'];
        const gestureNames = {
            point: '👆 Pointing',
            pinch: '👌 Pinch',
            palm: '🖐️ Open Palm',
            swipe: '👉 Swipe',
            null: '—',
        };

        const fingerStatus = data.fingers.map((ext, i) =>
            `<span class="debug-finger ${ext ? 'extended' : 'curled'}">${fingerEmojis[i]} ${fingerNames[i]}</span>`
        ).join('');

        this.$.debugPanel.innerHTML = `
      <div class="debug-row">
        <span class="debug-label">Camera:</span>
        <span class="debug-value" style="font-size:0.65rem;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${data.cameraName || '—'}</span>
      </div>
      <div class="debug-row">
        <span class="debug-label">Hand:</span>
        <span class="debug-value ${data.handDetected ? 'active' : ''}">${data.handDetected ? '✅ Detected' : '❌ No hand'}</span>
      </div>
      <div class="debug-row">
        <span class="debug-label">Gesture:</span>
        <span class="debug-value gesture-name">${gestureNames[data.gesture] || '—'}</span>
      </div>
      <div class="debug-row">
        <span class="debug-label">Fingers:</span>
        <span class="debug-value">${data.fingerCount}/5</span>
      </div>
      <div class="debug-fingers">${fingerStatus}</div>
      <div class="debug-row">
        <span class="debug-label">Pinch:</span>
        <span class="debug-value">${data.pinchDist.toFixed(3)}</span>
        <span class="debug-bar"><span class="debug-bar-fill" style="width:${Math.min(100, (1 - data.pinchDist / 0.2) * 100)}%"></span></span>
      </div>
      <div class="debug-row">
        <span class="debug-label">FPS:</span>
        <span class="debug-value">${this.engine.fps}</span>
      </div>
      <div class="debug-row">
        <span class="debug-label">Page:</span>
        <span class="debug-value">${this.mapper.currentPage + 1}/${this.mapper.totalPages}</span>
      </div>
    `;
    }

    _populateCameraSelector(cameras) {
        const selector = document.getElementById('camera-selector');
        if (!selector || cameras.length <= 1) return;

        selector.innerHTML = '';
        cameras.forEach((cam) => {
            const option = document.createElement('option');
            option.value = cam.deviceId;
            option.textContent = cam.label;
            if (cam.deviceId === this.engine.activeCameraId) option.selected = true;
            selector.appendChild(option);
        });

        const container = document.getElementById('camera-selector-container');
        if (container) container.classList.remove('hidden');

        selector.addEventListener('change', (e) => {
            this.engine.switchCamera(e.target.value);
        });
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Mapper Callbacks → DOM Updates
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    _bindMapperCallbacks() {
        this.mapper.onNavigate = (pageIndex, direction) => {
            this._navigateToPage(pageIndex, direction);
            this._showSwipeIndicator(direction);
        };
        this.mapper.onZoom = (zoomLevel) => this._applyZoom(zoomLevel);
        this.mapper.onScroll = (deltaY) => this._applyScroll(deltaY);
        this.mapper.onCursorMove = (x, y) => this._moveCursor(x, y);
        this.mapper.onClick = (x, y) => this._handleClick(x, y);
        this.mapper.onGestureChange = (type) => this._showGestureLabel(type);
        this.mapper.onDwellProgress = (data) => this._showDwellProgress(data);
    }

    // ── Page Navigation ──

    _navigateToPage(index, direction) {
        this._closeTheaterMode();
        const pages = document.querySelectorAll('.demo-page');
        pages.forEach((page, i) => {
            page.classList.remove('page-active', 'page-hidden-left', 'page-hidden-right');
            if (i === index) {
                page.classList.add('page-active');
            } else {
                if (i < index) page.classList.add('page-hidden-left');
                else page.classList.add('page-hidden-right');

                if (page.firstElementChild) {
                    page.firstElementChild.style.transform = 'scale(1)';
                }
            }
        });

        this.$.navButtons.forEach((btn) => {
            btn.classList.toggle('active', parseInt(btn.dataset.page) === index);
        });

        this.mapper.zoomLevel = 1.0;
        this._applyZoom(1.0, true);
        console.log(`[UI] Navigated to page ${index} (${Config.pages.names[index]})`);
    }

    _showSwipeIndicator(direction) {
        const el = direction === 'left' ? this.$.swipeLeft : this.$.swipeRight;
        el.classList.remove('hidden');
        clearTimeout(this._swipeTimer);
        this._swipeTimer = setTimeout(() => el.classList.add('hidden'), 800);
    }

    // ── Zoom ──

    _applyZoom(level, quiet = false) {
        const activePage = document.querySelector('.demo-page.page-active');
        if (activePage && activePage.firstElementChild) {
            activePage.firstElementChild.style.transformOrigin = '50% 0%';
            activePage.firstElementChild.style.transition = quiet ? 'none' : 'transform 0.1s ease-out';
            activePage.firstElementChild.style.transform = `scale(${level})`;
        }

        if (!quiet) {
            this.$.zoomLevel.textContent = `${Math.round(level * 100)}%`;
            this.$.zoomIndicator.classList.remove('hidden');
            clearTimeout(this._zoomTimer);
            this._zoomTimer = setTimeout(() => this.$.zoomIndicator.classList.add('hidden'), 1500);
        }
    }

    // ── Scroll ──

    _applyScroll(deltaY) {
        const activePage = document.querySelector('.demo-page.page-active');
        if (activePage) activePage.scrollBy({ top: deltaY, behavior: 'auto' });
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Cursor + Click (Premium Implementation)
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    /** Move cursor and highlight interactive elements underneath */
    _moveCursor(x, y) {
        // Show cursor
        this.$.cursorDot.classList.remove('hidden');
        this.$.cursorDot.style.left = `${x}px`;
        this.$.cursorDot.style.top = `${y}px`;

        // Cursor trail particles (throttled)
        this._trailThrottle++;
        if (this._trailThrottle % 3 === 0) {
            this._spawnTrail(x, y);
        }

        // Hover highlight on interactive elements
        const elementBelow = document.elementFromPoint(x, y);
        this._updateHoverHighlight(elementBelow);
    }

    /** Highlight interactive elements when cursor hovers over them */
    _updateHoverHighlight(element) {
        // Remove old highlight
        if (this._lastHoveredElement && this._lastHoveredElement !== element) {
            this._lastHoveredElement.classList.remove('gesture-hover-highlight');
        }

        if (!element) {
            this._lastHoveredElement = null;
            return;
        }

        // Check if the element or its parent is interactive
        const interactive = this._findInteractiveElement(element);

        if (interactive) {
            interactive.classList.add('gesture-hover-highlight');
            this._lastHoveredElement = interactive;
        } else {
            if (this._lastHoveredElement) {
                this._lastHoveredElement.classList.remove('gesture-hover-highlight');
            }
            this._lastHoveredElement = null;
        }
    }

    /** Find the nearest interactive ancestor (button, link, etc.) */
    _findInteractiveElement(el) {
        let current = el;
        let depth = 0;
        while (current && depth < 5) {
            const tag = current.tagName;
            if (tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'SELECT' ||
                tag === 'LABEL' || current.getAttribute('role') === 'button' ||
                current.onclick || current.classList.contains('nav-btn') ||
                current.classList.contains('gesture-card') ||
                current.classList.contains('gallery-item') ||
                current.classList.contains('note-card') ||
                current.classList.contains('theater-control') ||
                current.classList.contains('feature-item') ||
                current.classList.contains('setting-row')) {
                return current;
            }
            current = current.parentElement;
            depth++;
        }
        return null;
    }

    /** Spawn cursor trail particle */
    _spawnTrail(x, y) {
        const trail = document.createElement('div');
        trail.className = 'cursor-trail';
        trail.style.left = `${x}px`;
        trail.style.top = `${y}px`;
        document.body.appendChild(trail);
        setTimeout(() => trail.remove(), 400);
    }

    /** Show dwell progress ring */
    _showDwellProgress({ progress, x, y }) {
        if (!this._dwellRing) return;

        if (progress <= 0 || progress >= 1) {
            this._dwellRing.classList.add('hidden');
            return;
        }

        this._dwellRing.classList.remove('hidden');
        this._dwellRing.style.left = `${x}px`;
        this._dwellRing.style.top = `${y}px`;

        // Update SVG stroke-dashoffset for progress
        const circle = this._dwellRing.querySelector('.dwell-progress');
        if (circle) {
            const circumference = 2 * Math.PI * 22; // r=22
            circle.style.strokeDashoffset = circumference * (1 - progress);
        }
    }

    /** Handle click with premium visual feedback */
    _handleClick(x, y) {
        // Hide dwell ring
        if (this._dwellRing) this._dwellRing.classList.add('hidden');

        // Flash the cursor green
        this.$.cursorDot.classList.add('clicking');
        setTimeout(() => this.$.cursorDot.classList.remove('clicking'), 500);

        // Remove hover highlight temporarily
        if (this._lastHoveredElement) {
            this._lastHoveredElement.classList.remove('gesture-hover-highlight');
            this._lastHoveredElement.classList.add('gesture-click-flash');
            setTimeout(() => {
                if (this._lastHoveredElement) {
                    this._lastHoveredElement.classList.remove('gesture-click-flash');
                }
            }, 400);
        }

        // Ripple effect
        const ripple = document.createElement('div');
        ripple.className = 'click-ripple';
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        document.body.appendChild(ripple);

        const dot = document.createElement('div');
        dot.className = 'click-ripple-inner';
        dot.style.left = `${x}px`;
        dot.style.top = `${y}px`;
        document.body.appendChild(dot);

        setTimeout(() => { ripple.remove(); dot.remove(); }, 600);

        // Dispatch actual click
        const element = document.elementFromPoint(x, y);
        if (element) {
            // Find the interactive element to click
            const interactive = this._findInteractiveElement(element);
            const target = interactive || element;

            // If it's a gallery item, open theater mode
            if (target.classList.contains('gallery-item') && target.dataset.videoUrl) {
                this._openTheaterMode(target);
                return;
            }

            // If it's a theatre control button
            if (target.classList.contains('theater-control')) {
                if (target.id === 'btn-close-theater') this._closeTheaterMode();
                if (target.id === 'btn-share-video') this._copyShareLink();
                if (target.id === 'btn-fullscreen-theater') this._toggleFullscreen();
                return;
            }

            console.log(`[UI] 🖱️ Click at (${Math.round(x)}, ${Math.round(y)}) → ${target.tagName}${target.id ? '#' + target.id : ''}`);

            // Visual flash for the targets that don't already have it
            target.classList.add('gesture-click-flash');
            setTimeout(() => target.classList.remove('gesture-click-flash'), 400);

            // Use .click() as it's more reliable for <a> tags and default browser actions
            if (target.tagName === 'A' && target.href) {
                // For links, try click() first, then window.open fallback if it seems necessary
                target.click();

                // If the link has target="_blank", some browsers block programmed click() 
                // in some contexts. We can try to force it if needed, but click() is usually best.
            } else if (typeof target.click === 'function') {
                target.click();
            } else {
                // Manual dispatch as last resort
                const clickEvent = new MouseEvent('click', {
                    view: window,
                    bubbles: true,
                    cancelable: true,
                    clientX: x,
                    clientY: y
                });
                target.dispatchEvent(clickEvent);
            }
        }
    }

    // ── Gesture Label ──

    _showGestureLabel(type) {
        if (!type) {
            this.$.gestureLabel.classList.add('hidden');
            this.$.cursorDot.classList.add('hidden');
            this.$.cursorDot.style.background = '';
            if (this._dwellRing) this._dwellRing.classList.add('hidden');
            // Clear hover highlight
            if (this._lastHoveredElement) {
                this._lastHoveredElement.classList.remove('gesture-hover-highlight');
                this._lastHoveredElement = null;
            }
            return;
        }

        const labels = {
            point: { icon: '☝️', title: 'Pointing', desc: 'Hold still to click' },
            pinch: { icon: '👌', title: 'Pinch', desc: 'Zoom in/out' },
            palm: { icon: '🖐️', title: 'Open Palm', desc: 'Move to scroll' },
            swipe: { icon: '👋', title: 'Swipe!', desc: 'Page changed' },
        };

        const info = labels[type];
        if (!info) return;

        this.$.gestureLabel.innerHTML = `
      <span class="gesture-icon">${info.icon}</span>
      <span class="gesture-text">${info.title}<small>${info.desc}</small></span>
    `;
        this.$.gestureLabel.classList.remove('hidden', 'fade-out');

        clearTimeout(this._gestureLabelTimer);
        this._gestureLabelTimer = setTimeout(() => {
            this.$.gestureLabel.classList.add('fade-out');
            setTimeout(() => this.$.gestureLabel.classList.add('hidden'), Config.ui.gestureLabel.fadeOutDuration);
        }, Config.ui.gestureLabel.showDuration);
    }

    // ── Status ──

    _updateStatus(state, message) {
        this.$.gestureStatus.className = 'gesture-status';
        if (state === 'active') this.$.gestureStatus.classList.add('gesture-status--active');
        else if (state === 'error') this.$.gestureStatus.classList.add('gesture-status--error');
        this.$.statusText.textContent = message;
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // UI Controls
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    _bindUIControls() {
        this.$.navButtons.forEach((btn) => {
            btn.addEventListener('click', () => this.mapper.navigateTo(parseInt(btn.dataset.page)));
        });

        this.$.btnToggleCam.addEventListener('click', () => {
            this._camVisible = !this._camVisible;
            this.$.camPip.classList.toggle('minimized', !this._camVisible);
            this.$.btnToggleCam.classList.toggle('active-toggle', this._camVisible);
        });

        this.$.btnClosePip.addEventListener('click', (e) => {
            e.stopPropagation();
            this._camVisible = false;
            this.$.camPip.classList.add('minimized');
            this.$.btnToggleCam.classList.remove('active-toggle');
        });

        this.$.camPip.addEventListener('click', (e) => {
            if (this.$.camPip.classList.contains('minimized')) {
                this._camVisible = true;
                this.$.camPip.classList.remove('minimized');
                this.$.btnToggleCam.classList.add('active-toggle');
            }
        });

        this.$.btnToggleOverlay.addEventListener('click', () => {
            this._overlayVisible = !this._overlayVisible;
            this.$.overlay.style.display = this._overlayVisible ? '' : 'none';
            this.$.btnToggleOverlay.classList.toggle('active-toggle', this._overlayVisible);
        });

        this.$.btnToggleCam.classList.add('active-toggle');
        this.$.btnToggleOverlay.classList.add('active-toggle');
    }

    _openTheaterMode(target) {
        if (!this.$.theaterMode) {
            this.$.theaterMode = document.getElementById('theater-mode');
            this.$.theaterTitle = document.getElementById('theater-title');
            this.$.btnCloseTheater = document.getElementById('btn-close-theater');
            this.$.theaterInteraction = document.getElementById('theater-interaction-layer');
            this.$.theaterProgressGhost = document.querySelector('.theater-progress-ghost');

            if (this.$.btnCloseTheater) {
                this.$.btnCloseTheater.addEventListener('click', () => this._closeTheaterMode());
            }

            // Handle Interaction Layer Clicks
            if (this.$.theaterInteraction) {
                this.$.theaterInteraction.addEventListener('click', (e) => this._handleTheaterInteraction(e));
            }
        }

        const rawUrl = target.dataset.videoUrl;
        const title = target.querySelector('.gallery-item__title').textContent;
        this._currentVideoUrl = rawUrl;

        let videoId = '';
        const vMatch = rawUrl.match(/(?:v=|\/embed\/|\/watch\?v=|\/v\/|\/youtu\.be\/|watch\?.*?v=)([^#\&\?]*).*/);
        if (vMatch && vMatch[1].length === 11) videoId = vMatch[1];

        if (this.$.theaterMode && videoId) {
            this.$.theaterTitle.textContent = title;
            this.$.theaterMode.classList.remove('hidden');

            // Initialize or update player
            if (!this._ytPlayer) {
                this._ytPlayer = new YT.Player('theater-player', {
                    videoId: videoId,
                    playerVars: {
                        'autoplay': 1,
                        'controls': 1, // Keep native controls visible
                        'rel': 0,
                        'modestbranding': 1,
                        'enablejsapi': 1
                    },
                    events: {
                        'onReady': () => this._startTheaterUpdateLoop()
                    }
                });
            } else {
                this._ytPlayer.loadVideoById(videoId);
            }

            this._showGestureLabel('point');
            console.log(`[UI] Theater Mode: Playing ${title}`);
        }
    }

    _handleTheaterInteraction(e) {
        if (!this._ytPlayer || !this._ytPlayer.getPlayerState) return;

        const rect = this.$.theaterInteraction.getBoundingClientRect();
        const yPercent = (e.clientY - rect.top) / rect.height;
        const xPercent = (e.clientX - rect.left) / rect.width;

        // Bottom area (Progress Bar)
        if (yPercent > 0.85) {
            const duration = this._ytPlayer.getDuration();
            this._ytPlayer.seekTo(duration * xPercent, true);
            console.log(`[UI] Theater: Seek to ${Math.round(xPercent * 100)}%`);
        }
        // Bottom Right area (Fullscreen Toggle)
        else if (yPercent > 0.7 && xPercent > 0.85) {
            this._toggleFullscreen();
        }
        // Center/General area (Play/Pause Toggle)
        else {
            const state = this._ytPlayer.getPlayerState();
            if (state === 1) this._ytPlayer.pauseVideo();
            else this._ytPlayer.playVideo();
        }
    }

    _startTheaterUpdateLoop() {
        if (!this._ytPlayer || !this.$.theaterProgressGhost) return;

        const update = () => {
            if (this.$.theaterMode.classList.contains('hidden')) return;

            try {
                const current = this._ytPlayer.getCurrentTime();
                const total = this._ytPlayer.getDuration();
                if (total > 0) {
                    const prog = (current / total) * 100;
                    this.$.theaterProgressGhost.style.setProperty('--progress', `${prog}%`);
                }
            } catch (e) { }

            requestAnimationFrame(update);
        };
        update();
    }

    _closeTheaterMode() {
        if (this.$.theaterMode) {
            this.$.theaterMode.classList.add('hidden');
            if (this._ytPlayer && this._ytPlayer.pauseVideo) {
                this._ytPlayer.pauseVideo();
            }
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(() => { });
            }
            console.log(`[UI] Theater Mode: Closed`);
        }
    }

    _toggleFullscreen() {
        if (!this.$.theaterMode) return;
        if (!document.fullscreenElement) {
            this.$.theaterMode.requestFullscreen().catch(() => { });
        } else {
            document.exitFullscreen();
        }
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Keyboard Fallback
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    _bindKeyboard() {
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

            switch (e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    if (this.mapper.currentPage > 0) this.mapper.navigateTo(this.mapper.currentPage - 1);
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    if (this.mapper.currentPage < this.mapper.totalPages - 1) this.mapper.navigateTo(this.mapper.currentPage + 1);
                    break;
                case 'ArrowUp':
                    e.preventDefault(); this.mapper.scrollBy(-60); break;
                case 'ArrowDown':
                    e.preventDefault(); this.mapper.scrollBy(60); break;
                case '+': case '=':
                    e.preventDefault(); this.mapper.setZoom(this.mapper.zoomLevel + 0.1); break;
                case '-':
                    e.preventDefault(); this.mapper.setZoom(this.mapper.zoomLevel - 0.1); break;
                case '0':
                    e.preventDefault(); this.mapper.setZoom(1.0); break;
                case 'c': case 'C':
                    this.$.btnToggleCam.click(); break;
                case 'g': case 'G':
                    this.$.btnToggleOverlay.click(); break;
                case 'd': case 'D':
                    if (this.$.debugPanel) this.$.debugPanel.classList.toggle('hidden'); break;
                case '?':
                    this.$.keyboardHelp.classList.toggle('hidden'); break;
            }
        });
    }
}
