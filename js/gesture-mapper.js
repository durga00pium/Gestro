/**
 * Gestro — Gesture-to-Action Mapper (v2)
 * 
 * Translates gesture events into DOM actions.
 * Fixed swipe direction to match standard mobile convention:
 *   - User swipes left → next page
 *   - User swipes right → previous page
 */

class GestureMapper {
    /**
     * @param {GestureEngine} engine
     */
    constructor(engine) {
        this.engine = engine;

        // State
        this.currentPage = 0;
        this.totalPages = Config.pages.count;
        this.zoomLevel = 1.0;
        this._enabled = true;

        // Callbacks (set by UIController)
        this.onNavigate = null;
        this.onZoom = null;
        this.onScroll = null;
        this.onCursorMove = null;
        this.onClick = null;
        this.onGestureChange = null;
        this.onDwellProgress = null;

        this._bind();
    }

    set enabled(val) { this._enabled = val; }
    get enabled() { return this._enabled; }

    /** @private */
    _bind() {
        this.engine.on('swipe', (data) => this._handleSwipe(data));
        this.engine.on('pinch', (data) => this._handlePinch(data));
        this.engine.on('scroll', (data) => this._handleScroll(data));
        this.engine.on('point', (data) => this._handlePoint(data));
        this.engine.on('click', (data) => this._handleClick(data));
        this.engine.on('gesture', (data) => this._handleGestureChange(data));
        this.engine.on('dwellProgress', (data) => this._handleDwellProgress(data));
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    /** @private */
    _handleSwipe({ direction }) {
        if (!this._enabled) return;

        // Standard convention: swipe left → next page, swipe right → previous page
        if (direction === 'left' && this.currentPage < this.totalPages - 1) {
            this.currentPage++;
            if (this.onNavigate) this.onNavigate(this.currentPage, 'left');
        } else if (direction === 'right' && this.currentPage > 0) {
            this.currentPage--;
            if (this.onNavigate) this.onNavigate(this.currentPage, 'right');
        }
    }

    /** @private */
    _handlePinch({ direction }) {
        if (!this._enabled) return;

        const { minZoom, maxZoom, zoomInStep, zoomOutStep } = Config.gestures.pinch;

        if (direction === 'in') {
            this.zoomLevel = Math.max(minZoom, this.zoomLevel - zoomOutStep);
        } else {
            this.zoomLevel = Math.min(maxZoom, this.zoomLevel + zoomInStep);
        }

        if (this.onZoom) this.onZoom(this.zoomLevel);
    }

    /** @private */
    _handleScroll({ deltaY, direction }) {
        if (!this._enabled) return;
        if (this.onScroll) this.onScroll(deltaY, direction);
    }

    /** @private */
    _handlePoint({ x, y }) {
        if (!this._enabled) return;
        if (this.onCursorMove) this.onCursorMove(x, y);
    }

    /** @private */
    _handleClick({ x, y }) {
        if (!this._enabled) return;
        // Click dispatch and visual feedback handled entirely by UIController
        if (this.onClick) this.onClick(x, y);
    }

    /** @private */
    _handleGestureChange({ type }) {
        if (this.onGestureChange) this.onGestureChange(type);
    }

    /** @private */
    _handleDwellProgress(data) {
        if (this.onDwellProgress) this.onDwellProgress(data);
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Keyboard Fallback Actions
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    navigateTo(pageIndex) {
        if (pageIndex < 0 || pageIndex >= this.totalPages) return;
        const direction = pageIndex > this.currentPage ? 'left' : 'right';
        this.currentPage = pageIndex;
        if (this.onNavigate) this.onNavigate(this.currentPage, direction);
    }

    setZoom(level) {
        const { minZoom, maxZoom } = Config.gestures.pinch;
        this.zoomLevel = Math.max(minZoom, Math.min(maxZoom, level));
        if (this.onZoom) this.onZoom(this.zoomLevel);
    }

    scrollBy(deltaY) {
        const direction = deltaY > 0 ? 'down' : 'up';
        if (this.onScroll) this.onScroll(deltaY, direction);
    }
}
