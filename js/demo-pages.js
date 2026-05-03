/**
 * Gestro — Demo Page Content Generator
 * 
 * Creates rich demo page content to demonstrate gesture navigation.
 * Each page has interactive elements and scrollable content.
 */

class DemoPages {
  /**
   * Inject all demo pages into the container.
   * @param {HTMLElement} container
   */
  static init(container) {
    const pages = [
      DemoPages.homePage(),
      DemoPages.galleryPage(),
      DemoPages.notesPage(),
      DemoPages.aboutPage(),
      DemoPages.settingsPage(),
    ];

    pages.forEach((html, i) => {
      const div = document.createElement('div');
      div.className = `demo-page ${i === 0 ? 'page-active' : (i > 0 ? 'page-hidden-right' : 'page-hidden-left')}`;
      div.id = `page-${i}`;
      div.innerHTML = html;
      container.appendChild(div);
    });
  }

  static homePage() {
    return `
      <div class="page-home">
        <div class="hero-badge">
          <span class="hero-badge__dot"></span>
          <span>Gesture Recognition Active</span>
        </div>
        <h1 class="hero-title">
          <span style="font-family: 'Playfair Display', serif; font-style: italic; font-weight: normal; color: #fff; font-size: 2.2rem; display: block; margin-bottom: 5px;">not just a mouse,</span>
          Navigate with<br/>
          <span class="gradient-text">Your Hands</span>
        </h1>
        <p class="hero-desc">
          Use natural hand gestures to browse, scroll, zoom, and click — 
          entirely through your webcam. No hardware required.
        </p>
        <div class="hero-stats">
          <div class="stat">
            <div class="stat__value">4</div>
            <div class="stat__label">Gestures</div>
          </div>
          <div class="stat">
            <div class="stat__value">21</div>
            <div class="stat__label">Landmarks</div>
          </div>
          <div class="stat">
            <div class="stat__value">30</div>
            <div class="stat__label">FPS</div>
          </div>
          <div class="stat">
            <div class="stat__value">0ms</div>
            <div class="stat__label">Backend</div>
          </div>
        </div>
        <div class="gesture-cards">
          <div class="gesture-card" id="card-swipe">
            <div class="gesture-card__icon">👈👉</div>
            <div class="gesture-card__name">Swipe</div>
            <div class="gesture-card__desc">Wave your hand left or right to navigate between pages</div>
          </div>
          <div class="gesture-card" id="card-pinch">
            <div class="gesture-card__icon">👌</div>
            <div class="gesture-card__name">Pinch</div>
            <div class="gesture-card__desc">Bring thumb and index finger together to zoom in/out</div>
          </div>
          <div class="gesture-card" id="card-palm">
            <div class="gesture-card__icon">👋</div>
            <div class="gesture-card__name">Open Palm</div>
            <div class="gesture-card__desc">Show your open palm and move up/down to scroll</div>
          </div>
          <div class="gesture-card" id="card-point">
            <div class="gesture-card__icon">👆</div>
            <div class="gesture-card__name">Point</div>
            <div class="gesture-card__desc">Point your index finger to move the cursor. Hold to click</div>
          </div>
        </div>
      </div>
    `;
  }


  static galleryPage() {
    const lectures = [
      { title: 'CS50 2024: Computer Science', link: 'https://www.youtube.com/watch?v=LfaMVlDaQ24', color: ['#1e40af', '#3b82f6'], icon: '🎓' },
      { title: 'Machine Learning for Everyone', link: 'https://www.youtube.com/watch?v=i_LwzRVP7bg', color: ['#047857', '#10b981'], icon: '🤖' },
      { title: 'JavaScript Full Course 2024', link: 'https://www.youtube.com/watch?v=EerdGm-1Fz0', color: ['#b45309', '#f59e0b'], icon: '📜' },
      { title: 'Data Structures & Algorithms', link: 'https://www.youtube.com/watch?v=RBSGKlAvoiM', color: ['#7c3aed', '#8b5cf6'], icon: '🧮' },
      { title: 'React JS Course for Beginners', link: 'https://www.youtube.com/watch?v=bMknfKXIFA8', color: ['#0891b2', '#06b6d4'], icon: '⚛️' },
      { title: 'Python for Everybody (Full)', link: 'https://www.youtube.com/watch?v=8DvywoWv6fI', color: ['#be185d', '#ec4899'], icon: '🐍' },
      { title: 'HTML & CSS Full Course', link: 'https://www.youtube.com/watch?v=mU6an7qBrJk', color: ['#4338ca', '#6366f1'], icon: '🌐' },
      { title: 'Introduction to AI (MIT)', link: 'https://www.youtube.com/watch?v=5EqRovkUPTM', color: ['#b91c1c', '#ef4444'], icon: '👁️' },
      { title: 'UX Design Course (Google)', link: 'https://www.youtube.com/watch?v=c9Wg6Cb_YlU', color: ['#5b21b6', '#7c3aed'], icon: '🎨' },
    ];

    const items = lectures.map((l, i) => `
      <div class="gallery-item" id="gallery-item-${i}" 
           data-video-url="${l.link}" 
           style="background: linear-gradient(135deg, ${l.color[0]}, ${l.color[1]}); text-decoration: none; color: white;">
        <div class="gallery-item__content" style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 20px; text-align: center;">
          <div class="gallery-item__icon" style="font-size: 3rem; margin-bottom: 12px; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.2));">${l.icon}</div>
          <span class="gallery-item__title" style="font-weight: 700; font-size: 1rem; line-height: 1.3; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">${l.title}</span>
        </div>
        <div class="gallery-item__overlay" style="justify-content: center; align-items: center; background: rgba(0,0,0,0.4);">
          <span class="gallery-item__cta" style="background: white; color: black; padding: 8px 20px; border-radius: 20px; font-weight: 700; font-size: 0.85rem; box-shadow: 0 4px 12px rgba(0,0,0,0.3);">Watch in App</span>
        </div>
      </div>
    `).join('');

    return `
      <div class="page-gallery">
        <!-- Theater Mode Container (Hidden by default) -->
        <div id="theater-mode" class="theater-mode hidden">
          <div class="theater-header">
            <button id="btn-close-theater" class="theater-control theater-close">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
              <span>Back</span>
            </button>
            <h3 id="theater-title" class="theater-title">Lecture Title</h3>
            <div id="theater-status-hint" class="theater-hint">Point & Click to Pause/Play</div>
          </div>
          <div class="theater-body">
            <!-- The actual YouTube Player will be injected here -->
            <div id="theater-player"></div>
            
            <!-- Transparent Layer to intercept gesture clicks -->
            <div id="theater-interaction-layer" class="theater-interaction-layer">
              <div class="theater-interaction-center"></div>
              <div class="theater-interaction-bottom">
                <div class="theater-progress-ghost"></div>
              </div>
            </div>
          </div>
        </div>

        <h2 class="page-section-title">Online Lectures</h2>
        <p class="page-section-subtitle">Access world-class educational content — scroll to explore more</p>
        <div class="gallery-grid">
          ${items}
        </div>
        <br/><br/>
        <h2 class="page-section-title">Recommended for You</h2>
        <p class="page-section-subtitle">Curated based on your interests in AI and Gesture Technology</p>
        <div class="gallery-grid">
          ${lectures.slice().reverse().map((l, i) => `
            <div class="gallery-item" data-video-url="${l.link}" style="background: linear-gradient(135deg, ${l.color[1]}, ${l.color[0]}); color: white;">
              <div class="gallery-item__content" style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 20px; text-align: center;">
                <div class="gallery-item__icon" style="font-size: 2.5rem; margin-bottom: 8px;">${l.icon}</div>
                <span class="gallery-item__title" style="font-weight: 600; font-size: 0.9rem;">${l.title}</span>
              </div>
              <div class="gallery-item__overlay" style="justify-content: center; align-items: center; background: rgba(0,0,0,0.4);">
                <span class="gallery-item__cta" style="background: white; color: black; padding: 6px 16px; border-radius: 20px; font-weight: 700; font-size: 0.8rem;">Play Now</span>
              </div>
            </div>
          `).join('')} 
        </div>
      </div>
    `;
  }

  static notesPage() {
    const resources = [
      {
        title: 'Computer Science Distilled',
        type: 'PDF Guide',
        desc: 'A walkthrough of computer science concepts you must know.',
        link: 'https://github.com/itandev/itandev/blob/master/Computer%20Science%20Distilled%20Learn%20the%20Art%20of%20Solving%20Computational%20Problems%20by%20Wladston%20Ferreira%20Filho.pdf',
        icon: '📚',
        color: '#3b82f6'
      },
      {
        title: 'JavaScript Cheat Sheet',
        type: 'Quick Reference',
        desc: 'Essential JS syntax, methods, and patterns for students.',
        link: 'https://overapi.com/javascript',
        icon: '📝',
        color: '#f59e0b'
      },
      {
        title: 'GitHub Student Pack',
        type: 'Resource Hub',
        desc: 'The best cloud developer tools for students at no cost.',
        link: 'https://education.github.com/pack',
        icon: '🎁',
        color: '#10b981'
      },
      {
        title: 'MDN Web Docs',
        type: 'Documentation',
        desc: 'The ultimate resource for developers, by developers.',
        link: 'https://developer.mozilla.org/',
        icon: '🌍',
        color: '#6366f1'
      },
      {
        title: 'Algorithm Visualizer',
        type: 'Interactive Tool',
        desc: 'Visualize data structures and algorithms in real-time.',
        link: 'https://algorithm-visualizer.org/',
        icon: '🔍',
        color: '#ec4899'
      },
      {
        title: 'Prompt Engineering Guide',
        type: 'AI Course',
        desc: 'Learn the art of communicating with AI models effectively.',
        link: 'https://www.promptingguide.ai/',
        icon: '🤖',
        color: '#8b5cf6'
      }
    ];

    const cards = resources.map((r, i) => `
      <div class="note-card" id="note-card-${i}">
        <div class="note-card__header" style="background: ${r.color}20; color: ${r.color};">
          <span class="note-card__icon">${r.icon}</span>
          <span class="note-card__type">${r.type}</span>
        </div>
        <div class="note-card__body">
          <h3 class="note-card__title">${r.title}</h3>
          <p class="note-card__desc">${r.desc}</p>
          <a href="${r.link}" target="_blank" class="note-card__link">
            Open Resource
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/></svg>
          </a>
        </div>
      </div>
    `).join('');

    return `
      <div class="page-notes">
        <h2 class="page-section-title">Course Resources & Notes</h2>
        <p class="page-section-subtitle">Hand-picked materials to help you excel in your studies</p>
        
        <div class="notes-grid">
          ${cards}
        </div>

        <div class="notes-footer">
          <div class="notes-tip">
            <span class="notes-tip__icon">💡</span>
            <div class="notes-tip__text">
              <strong>Tip:</strong> You can use the <strong>Pinch</strong> gesture to zoom in on complex diagrams within these resources.
            </div>
          </div>
        </div>
      </div>
    `;
  }

  static aboutPage() {
    const features = [
      { icon: '🧠', title: 'MediaPipe Hands', desc: 'Google\'s state-of-the-art hand tracking solution running entirely in your browser using WebAssembly and WebGL.' },
      { icon: '⚡', title: 'Real-time Processing', desc: 'Processes each video frame in milliseconds, detecting 21 hand landmarks with sub-pixel accuracy at 30 FPS.' },
      { icon: '🔒', title: 'Privacy First', desc: 'All processing happens locally on your device. No video data is ever sent to any server.' },
      { icon: '🎯', title: 'Smart Gesture Classification', desc: 'Advanced algorithms with smoothing, dead zones, cooldowns, and dwell detection for reliable gesture recognition.' },
      { icon: '♿', title: 'Accessible', desc: 'Full keyboard and mouse fallback controls ensure the app is usable even without a camera.' },
      { icon: '🌐', title: 'Cross-Browser', desc: 'Works on Chrome, Edge, and Firefox. Built with standard Web APIs for maximum compatibility.' },
      { icon: '📦', title: 'Zero Backend', desc: 'No servers, no API keys, no dependencies to install. Open the HTML file and you\'re running.' },
      { icon: '🎨', title: 'Visual Feedback', desc: 'Real-time hand skeleton overlay, gesture labels, cursor dot, and zoom indicators keep you informed.' },
    ];

    const featureHtml = features.map((f, i) => `
      <div class="feature-item" id="feature-${i}">
        <div class="feature-icon">${f.icon}</div>
        <div class="feature-content">
          <h3>${f.title}</h3>
          <p>${f.desc}</p>
        </div>
      </div>
    `).join('');

    return `
      <div class="page-about">
        <div class="about-header">
          <h2 class="page-section-title">About Gestro</h2>
          <p class="page-section-subtitle">A showcase of browser-native hand gesture recognition</p>
        </div>
        <div class="feature-list">
          ${featureHtml}
        </div>
      </div>
    `;
  }

  static settingsPage() {
    return `
      <div class="page-settings">
        <h2 class="page-section-title">Settings</h2>
        <p class="page-section-subtitle">Customize your gesture experience</p>

        <div class="settings-section">
          <div class="settings-section__title">Gesture Recognition</div>
          
          <div class="setting-row" id="setting-tracking">
            <div>
              <div class="setting-row__label">Enable Hand Tracking</div>
              <div class="setting-row__desc">Toggle real-time gesture recognition</div>
            </div>
            <label class="toggle">
              <input type="checkbox" checked id="toggle-tracking" />
              <span class="toggle__slider"></span>
            </label>
          </div>

          <div class="setting-row" id="setting-overlay">
            <div>
              <div class="setting-row__label">Show Hand Skeleton</div>
              <div class="setting-row__desc">Display hand landmarks on screen</div>
            </div>
            <label class="toggle">
              <input type="checkbox" checked id="toggle-skeleton" />
              <span class="toggle__slider"></span>
            </label>
          </div>

          <div class="setting-row" id="setting-labels">
            <div>
              <div class="setting-row__label">Gesture Labels</div>
              <div class="setting-row__desc">Show gesture name when detected</div>
            </div>
            <label class="toggle">
              <input type="checkbox" checked id="toggle-labels" />
              <span class="toggle__slider"></span>
            </label>
          </div>
        </div>

        <div class="settings-section">
          <div class="settings-section__title">Sensitivity</div>
          
          <div class="setting-row" id="setting-swipe-sens">
            <div>
              <div class="setting-row__label">Swipe Sensitivity</div>
              <div class="setting-row__desc">How far you need to move to trigger a swipe</div>
            </div>
            <input type="range" class="range-slider" min="1" max="10" value="5" id="slider-swipe" />
          </div>

          <div class="setting-row" id="setting-scroll-speed">
            <div>
              <div class="setting-row__label">Scroll Speed</div>
              <div class="setting-row__desc">How fast pages scroll with open palm</div>
            </div>
            <input type="range" class="range-slider" min="1" max="10" value="5" id="slider-scroll" />
          </div>

          <div class="setting-row" id="setting-dwell">
            <div>
              <div class="setting-row__label">Click Dwell Time</div>
              <div class="setting-row__desc">How long to hold position before clicking</div>
            </div>
            <input type="range" class="range-slider" min="1" max="10" value="5" id="slider-dwell" />
          </div>
        </div>

        <div class="settings-section">
          <div class="settings-section__title">Display</div>
          
          <div class="setting-row" id="setting-camera-pip">
            <div>
              <div class="setting-row__label">Camera Preview</div>
              <div class="setting-row__desc">Show webcam picture-in-picture</div>
            </div>
            <label class="toggle">
              <input type="checkbox" checked id="toggle-camera" />
              <span class="toggle__slider"></span>
            </label>
          </div>

          <div class="setting-row" id="setting-cursor">
            <div>
              <div class="setting-row__label">Gesture Cursor</div>
              <div class="setting-row__desc">Show cursor dot when pointing</div>
            </div>
            <label class="toggle">
              <input type="checkbox" checked id="toggle-cursor" />
              <span class="toggle__slider"></span>
            </label>
          </div>
        </div>
      </div>
    `;
  }
}
