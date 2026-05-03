/**
 * Gestro — Gesture Recognition Engine (v3)
 * 
 * FIXED: Camera selection — discovers all cameras, prefers physical over virtual.
 * Uses getUserMedia directly for reliable video display.
 * Improved gesture classification using tip-vs-PIP method.
 * Velocity-based swipe detection tracked independently.
 */

class GestureEngine {
    constructor() {
        /** @type {Hands|null} */
        this.hands = null;
        /** @type {HTMLVideoElement|null} */
        this.videoElement = null;
        /** @type {MediaStream|null} */
        this.stream = null;

        // Event system
        this._listeners = {};

        // State
        this._running = false;
        this._processing = false;
        this._lastLandmarks = null;
        this.currentGesture = null;

        // Available cameras
        this.cameras = [];
        this.activeCameraId = null;

        // FPS tracking
        this._frameCount = 0;
        this._fpsLastTime = performance.now();
        this.fps = 0;

        // ── Swipe tracking ──
        this._wristHistory = [];
        this._swipeCooldownUntil = 0;

        // ── Pinch tracking ──
        this._lastPinchDist = null;
        this._pinchCooldownUntil = 0;

        // ── Scroll tracking ──
        this._lastPalmY = null;
        this._scrollSmoothed = 0;

        // ── Point / dwell tracking ──
        this._dwellStart = null;
        this._dwellPos = { x: 0, y: 0 };
        this._lastCursorPos = { x: 0, y: 0 };
        this._dwellTriggered = false;

        // ── Debug data ──
        this.debugData = {
            fingers: [false, false, false, false, false],
            fingerCount: 0,
            pinchDist: 0,
            handDetected: false,
            gesture: null,
            cameraName: '',
        };
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Lifecycle
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    /**
     * Initialize: discover cameras, get stream, set up MediaPipe, start processing.
     * @param {HTMLVideoElement} videoElement
     */
    async init(videoElement) {
        this.videoElement = videoElement;

        // 1. Set up MediaPipe Hands
        console.log('[GestureEngine] Setting up MediaPipe Hands...');
        this.hands = new Hands({
            locateFile: (file) =>
                `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        });

        this.hands.setOptions({
            maxNumHands: Config.mediapipe.maxNumHands,
            modelComplexity: Config.mediapipe.modelComplexity,
            minDetectionConfidence: Config.mediapipe.minDetectionConfidence,
            minTrackingConfidence: Config.mediapipe.minTrackingConfidence,
        });

        this.hands.onResults((results) => this._onResults(results));

        // 2. Discover available cameras
        await this._discoverCameras();

        // 3. Select the best camera (prefer physical over virtual)
        const selectedCamera = this._selectBestCamera();
        console.log('[GestureEngine] Selected camera:', selectedCamera?.label || 'default');

        // 4. Start camera stream
        await this._startCamera(selectedCamera?.deviceId);

        // 5. Start the processing loop
        this._running = true;
        this._processLoop();

        this._emit('status', { state: 'active', message: 'Hand tracking active' });
        console.log('[GestureEngine] ✅ Engine initialized and running');
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Camera Management
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    /**
     * Discover all available cameras on the system.
     * @private
     */
    async _discoverCameras() {
        try {
            // First request basic permission so we can see device labels
            const tempStream = await navigator.mediaDevices.getUserMedia({ video: true });
            tempStream.getTracks().forEach(t => t.stop()); // Release immediately

            const devices = await navigator.mediaDevices.enumerateDevices();
            this.cameras = devices
                .filter(d => d.kind === 'videoinput')
                .map(d => ({
                    deviceId: d.deviceId,
                    label: d.label || `Camera ${d.deviceId.slice(0, 8)}`,
                }));

            console.log('[GestureEngine] Found cameras:', this.cameras.map(c => c.label));
            this._emit('camerasDiscovered', { cameras: this.cameras });
        } catch (err) {
            console.error('[GestureEngine] Camera discovery failed:', err);
            this.cameras = [];
        }
    }

    /**
     * Select the best camera automatically.
     * Skips virtual cameras (OBS, ManyCam, etc.) and prefers physical cameras.
     * @private
     * @returns {Object|null} Camera object or null for default
     */
    _selectBestCamera() {
        if (this.cameras.length === 0) return null;
        if (this.cameras.length === 1) return this.cameras[0];

        // Keywords that indicate virtual/software cameras
        const virtualKeywords = [
            'virtual', 'obs', 'manycam', 'snap camera', 'xsplit',
            'droidcam', 'iriun', 'epoccam', 'ndi', 'camtwist',
            'mmhmm', 'prism', 'streamlabs', 'avatarify'
        ];

        // Try to find a non-virtual camera first
        const physicalCameras = this.cameras.filter(cam => {
            const label = cam.label.toLowerCase();
            return !virtualKeywords.some(keyword => label.includes(keyword));
        });

        if (physicalCameras.length > 0) {
            console.log('[GestureEngine] Preferring physical camera:', physicalCameras[0].label);
            return physicalCameras[0];
        }

        // Fallback to first camera
        return this.cameras[0];
    }

    /**
     * Start camera stream with specific device ID.
     * @param {string|null} deviceId - specific camera, or null for default
     */
    async _startCamera(deviceId) {
        // Stop existing stream if any
        if (this.stream) {
            this.stream.getTracks().forEach(t => t.stop());
        }

        const constraints = {
            video: {
                width: { ideal: Config.camera.width },
                height: { ideal: Config.camera.height },
                facingMode: 'user',
            },
            audio: false,
        };

        // Use specific device if provided
        if (deviceId) {
            constraints.video.deviceId = { exact: deviceId };
            // Remove facingMode when using exact deviceId (they conflict)
            delete constraints.video.facingMode;
        }

        console.log('[GestureEngine] Requesting camera with constraints:', JSON.stringify(constraints));

        this.stream = await navigator.mediaDevices.getUserMedia(constraints);
        this.activeCameraId = deviceId;

        // Get the actual camera name from the track
        const videoTrack = this.stream.getVideoTracks()[0];
        const cameraName = videoTrack?.label || 'Unknown';
        this.debugData.cameraName = cameraName;
        console.log(`[GestureEngine] Camera stream active: "${cameraName}" (${videoTrack?.getSettings()?.width}x${videoTrack?.getSettings()?.height})`);

        // Assign to video element
        this.videoElement.srcObject = this.stream;
        this.videoElement.muted = true;
        this.videoElement.playsInline = true;

        // Wait for video to be ready
        await new Promise((resolve, reject) => {
            this.videoElement.onloadedmetadata = () => resolve();
            this.videoElement.onerror = (e) => reject(new Error('Video element error: ' + e.message));
            // Timeout fallback
            setTimeout(() => resolve(), 3000);
        });

        await this.videoElement.play();

        console.log(`[GestureEngine] Video playing: ${this.videoElement.videoWidth}x${this.videoElement.videoHeight}, readyState=${this.videoElement.readyState}`);
    }

    /**
     * Switch to a different camera by device ID.
     * @param {string} deviceId
     */
    async switchCamera(deviceId) {
        console.log('[GestureEngine] Switching camera to:', deviceId);
        try {
            await this._startCamera(deviceId);
            this._emit('cameraSwitched', { deviceId, label: this.debugData.cameraName });
            this._emit('status', { state: 'active', message: `Camera: ${this.debugData.cameraName}` });
        } catch (err) {
            console.error('[GestureEngine] Camera switch failed:', err);
            this._emit('status', { state: 'error', message: 'Camera switch failed' });
        }
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Processing Loop
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    /** @private */
    _processLoop() {
        if (!this._running) return;

        if (this.videoElement.readyState >= 2 && !this._processing) {
            this._processing = true;
            this.hands.send({ image: this.videoElement }).then(() => {
                this._processing = false;
            }).catch((err) => {
                console.warn('[GestureEngine] Frame error:', err);
                this._processing = false;
            });
        }

        // FPS counter
        this._frameCount++;
        const now = performance.now();
        if (now - this._fpsLastTime >= 1000) {
            this.fps = this._frameCount;
            this._frameCount = 0;
            this._fpsLastTime = now;
        }

        requestAnimationFrame(() => this._processLoop());
    }

    /** Stop the engine. */
    stop() {
        this._running = false;
        if (this.stream) {
            this.stream.getTracks().forEach((t) => t.stop());
        }
        this._emit('status', { state: 'inactive', message: 'Tracking stopped' });
    }

    get isRunning() {
        return this._running;
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Event System
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    on(event, callback) {
        if (!this._listeners[event]) this._listeners[event] = [];
        this._listeners[event].push(callback);
    }

    off(event, callback) {
        if (!this._listeners[event]) return;
        this._listeners[event] = this._listeners[event].filter((cb) => cb !== callback);
    }

    /** @private */
    _emit(event, data) {
        if (!this._listeners[event]) return;
        for (const cb of this._listeners[event]) {
            try { cb(data); } catch (e) { console.error(`[GestureEngine] Event "${event}" error:`, e); }
        }
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // MediaPipe Results
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    /** @private */
    _onResults(results) {
        const now = performance.now();

        this._emit('landmarks', {
            landmarks: results.multiHandLandmarks,
            handedness: results.multiHandedness,
        });

        if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
            this._resetTracking();
            this.debugData.handDetected = false;
            this.debugData.gesture = null;
            this.debugData.fingers = [false, false, false, false, false];
            this.debugData.fingerCount = 0;

            if (this.currentGesture !== null) {
                this.currentGesture = null;
                this._emit('gesture', { type: null });
            }
            this._emit('debug', this.debugData);
            return;
        }

        const landmarks = results.multiHandLandmarks[0];
        this._lastLandmarks = landmarks;
        this.debugData.handDetected = true;

        // Always track wrist for swipe
        this._trackWrist(landmarks, now);

        // Classify gesture
        const gesture = this._classifyGesture(landmarks, now);
        this.debugData.gesture = gesture;
        this._emit('debug', this.debugData);

        if (gesture !== this.currentGesture) {
            this.currentGesture = gesture;
            this._emit('gesture', { type: gesture });
        }
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Finger Detection (tip vs PIP)
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    /**
     * Detect extended fingers: tip above PIP joint = extended.
     * @private
     * @returns {boolean[]} [thumb, index, middle, ring, pinky]
     */
    _getExtendedFingers(lm) {
        const extended = [];

        // Thumb: tip farther from wrist (in X) than IP joint
        const wrist = lm[0];
        const thumbTipDist = Math.abs(lm[4].x - wrist.x);
        const thumbIPDist = Math.abs(lm[3].x - wrist.x);
        extended.push(thumbTipDist > thumbIPDist);

        // Index (8 vs 6), Middle (12 vs 10), Ring (16 vs 14), Pinky (20 vs 18)
        extended.push(lm[8].y < lm[6].y);
        extended.push(lm[12].y < lm[10].y);
        extended.push(lm[16].y < lm[14].y);
        extended.push(lm[20].y < lm[18].y);

        this.debugData.fingers = extended;
        this.debugData.fingerCount = extended.filter(Boolean).length;

        return extended;
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Gesture Classification
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    /** @private */
    _classifyGesture(lm, now) {
        const extended = this._getExtendedFingers(lm);
        const extendedCount = extended.filter(Boolean).length;

        // 1. PINCH
        const pinchDist = this._getPinchDistance(lm);
        this.debugData.pinchDist = pinchDist;

        if (pinchDist < Config.gestures.pinch.threshold) {
            this._handlePinch(pinchDist, now);
            this._resetDwell();
            this._lastPalmY = null;
            return 'pinch';
        }

        // 2. POINTING (only index extended)
        if (extended[1] && !extended[2] && !extended[3] && !extended[4]) {
            this._handlePointing(lm, now);
            this._lastPalmY = null;
            return 'point';
        } else {
            this._resetDwell();
        }

        // 3. OPEN PALM (4+ fingers extended)
        if (extendedCount >= Config.gestures.scroll.minFingers) {
            this._handleScroll(lm, now);
            return 'palm';
        } else {
            this._lastPalmY = null;
            this._scrollSmoothed = 0;
        }

        // 4. SWIPE (fist/few fingers + fast horizontal movement)
        if (extendedCount <= 2) {
            if (this._detectSwipe(now)) {
                return 'swipe';
            }
        }

        return null;
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Gesture Handlers
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    /** @private */
    _getPinchDistance(lm) {
        return Math.hypot(lm[4].x - lm[8].x, lm[4].y - lm[8].y);
    }

    /** @private */
    _handlePinch(dist, now) {
        if (now < this._pinchCooldownUntil) return;
        this._pinchCooldownUntil = now + Config.gestures.pinch.cooldown;

        const direction = (this._lastPinchDist !== null && dist < this._lastPinchDist) ? 'in' : 'out';
        this._lastPinchDist = dist;

        this._emit('pinch', { distance: dist, direction });
    }

    /** @private */
    _handlePointing(lm, now) {
        const tip = lm[8];
        const screenX = (1 - tip.x) * window.innerWidth;
        const screenY = tip.y * window.innerHeight;

        const s = Config.ui.cursor.smoothing;
        this._lastCursorPos.x += (screenX - this._lastCursorPos.x) * s;
        this._lastCursorPos.y += (screenY - this._lastCursorPos.y) * s;

        this._emit('point', { x: this._lastCursorPos.x, y: this._lastCursorPos.y });

        // Dwell-to-click
        const c = Config.gestures.point;
        if (!this._dwellStart) {
            this._dwellStart = now;
            this._dwellPos = { x: this._lastCursorPos.x, y: this._lastCursorPos.y };
            this._dwellTriggered = false;
        } else {
            const dx = this._lastCursorPos.x - this._dwellPos.x;
            const dy = this._lastCursorPos.y - this._dwellPos.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist > c.dwellRadius) {
                this._dwellStart = now;
                this._dwellPos = { x: this._lastCursorPos.x, y: this._lastCursorPos.y };
                this._dwellTriggered = false;
            } else if (!this._dwellTriggered && (now - this._dwellStart) > c.dwellTime) {
                this._dwellTriggered = true;
                this._emit('click', { x: this._lastCursorPos.x, y: this._lastCursorPos.y });
            }
        }

        if (this._dwellStart && !this._dwellTriggered) {
            const progress = Math.min(1, (now - this._dwellStart) / c.dwellTime);
            this._emit('dwellProgress', { progress, x: this._lastCursorPos.x, y: this._lastCursorPos.y });
        }
    }

    /** @private */
    _resetDwell() {
        this._dwellStart = null;
        this._dwellTriggered = false;
    }

    /** @private */
    _handleScroll(lm, now) {
        const palmY = (lm[0].y + lm[9].y + lm[5].y) / 3;

        if (this._lastPalmY !== null) {
            const delta = palmY - this._lastPalmY;
            const speed = Config.gestures.scroll.speed;
            const smoothing = Config.gestures.scroll.smoothing;
            const scrollAmount = delta * speed * 100;

            this._scrollSmoothed += (scrollAmount - this._scrollSmoothed) * smoothing;

            if (Math.abs(this._scrollSmoothed) > 0.5) {
                this._emit('scroll', {
                    deltaY: this._scrollSmoothed,
                    direction: this._scrollSmoothed > 0 ? 'down' : 'up',
                });
            }
        }

        this._lastPalmY = palmY;
    }

    /** @private */
    _trackWrist(lm, now) {
        this._wristHistory.push({ x: lm[0].x, y: lm[0].y, time: now });
        const window = Config.gestures.swipe.historyWindow;
        while (this._wristHistory.length > 0 && now - this._wristHistory[0].time > window) {
            this._wristHistory.shift();
        }
    }

    /** @private */
    _detectSwipe(now) {
        if (this._wristHistory.length < 5) return false;
        if (now < this._swipeCooldownUntil) return false;

        const first = this._wristHistory[0];
        const last = this._wristHistory[this._wristHistory.length - 1];

        const dx = last.x - first.x;
        const dt = last.time - first.time;

        if (dt < 50) return false;

        if (Math.abs(dx) >= Config.gestures.swipe.minDistance && dt < Config.gestures.swipe.maxDuration) {
            const direction = dx > 0 ? 'left' : 'right';
            this._emit('swipe', { direction });
            this._swipeCooldownUntil = now + Config.gestures.swipe.cooldown;
            this._wristHistory = [];
            return true;
        }

        return false;
    }

    /** @private */
    _resetTracking() {
        this._lastPalmY = null;
        this._scrollSmoothed = 0;
        this._lastPinchDist = null;
        this._wristHistory = [];
        this._resetDwell();
    }
}
