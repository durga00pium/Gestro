/**
 * Gestro — Configuration Module
 * 
 * Central configuration for gesture thresholds, timing, and behavior.
 * Tuned for reliable real-world detection.
 */

const Config = {
  // ── MediaPipe Hands Settings ──
  mediapipe: {
    maxNumHands: 1,
    modelComplexity: 1,       // 0 = lite, 1 = full
    minDetectionConfidence: 0.6,
    minTrackingConfidence: 0.5,
  },

  // ── Camera ──
  camera: {
    width: 640,
    height: 480,
  },

  // ── Gesture Thresholds ──
  gestures: {
    // Swipe: velocity-based wrist movement
    swipe: {
      minDistance: 0.12,       // Normalized horizontal distance
      maxDuration: 500,        // ms — max time window
      cooldown: 1000,          // ms — cooldown between swipes
      historyWindow: 500,      // ms — wrist position history to keep
    },

    // Pinch (zoom) detection
    pinch: {
      threshold: 0.15,         // Normalized distance — below = entering pinch state
      zoomInStep: 0.05,
      zoomOutStep: 0.05,
      minZoom: 0.5,
      maxZoom: 2.5,
      cooldown: 50,            // Reduced for smoother continuous zoom
    },

    // Open palm (scroll) detection
    scroll: {
      speed: 12,               // Pixels per delta unit
      smoothing: 0.35,
      minFingers: 4,           // Minimum extended fingers for palm
    },

    // Pointing (click) detection
    point: {
      dwellTime: 700,        // ms to hover before clicking (reduced for faster clicks)
      dwellRadius: 40,         // px — max movement during dwell (increased for easier holding)
    },
  },

  // ── UI Settings ──
  ui: {
    gestureLabel: {
      showDuration: 2000,
      fadeOutDuration: 300,
    },
    overlay: {
      landmarkColor: 'rgba(167, 139, 250, 0.7)',
      connectionColor: 'rgba(99, 102, 241, 0.35)',
      landmarkRadius: 4,
    },
    cursor: {
      smoothing: 0.3,
    },
  },

  // ── Pages ──
  pages: {
    count: 5,
    names: ['Home', 'Lectures', 'Notes', 'About', 'Settings'],
  },

  // ── Debug ──
  debug: true,   // Show debug panel
};

Object.freeze(Config);
