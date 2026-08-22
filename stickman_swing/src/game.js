// Core Game Controller & Physics Engine Loop

class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        this.state = 'MENU'; // MENU, PLAYING, GAME_OVER

        this.stickman = new Stickman(120, 240);
        this.levelManager = new LevelManager();
        this.ui = new UI();

        this.cameraX = 0;
        this.distance = 0;
        this.stars = 0;
        this.highScore = parseInt(localStorage.getItem('stickman_swing_high_score') || '0', 10);

        this.isPointerDown = false;
        this.targetPeg = null;
        this.lastTime = performance.now();
    }

    resize(w, h) {
        this.canvas.width = w;
        this.canvas.height = h;
    }

    startNewGame() {
        this.state = 'PLAYING';
        this.stickman.reset(120, this.canvas.height * 0.4);
        this.levelManager.reset(this.canvas.height);
        this.cameraX = 0;
        this.distance = 0;
        this.stars = 0;
        this.isPointerDown = false;
        this.targetPeg = null;
    }

    onPointerDown() {
        Sound.init();

        if (this.state === 'MENU' || this.state === 'GAME_OVER') {
            this.startNewGame();
            return;
        }

        if (this.state === 'PLAYING') {
            this.isPointerDown = true;
            // Raycast target peg ahead
            const targetPeg = Physics.findTargetPeg(this.stickman.x, this.stickman.y, this.levelManager.pegs);
            if (targetPeg) {
                this.targetPeg = targetPeg;
                this.stickman.attachToPeg(targetPeg);
                this.ui.addBurstParticles(targetPeg.x - this.cameraX, targetPeg.y, '#38bdf8', 12);
            }
        }
    }

    onPointerUp() {
        if (this.state === 'PLAYING') {
            this.isPointerDown = false;

            if (this.stickman.isGrappling) {
                // Evaluate Launch Release Quality
                const launchEval = Physics.evaluateLaunchQuality(this.stickman);

                this.stickman.detachRope();

                if (launchEval.isPerfect) {
                    Sound.playPerfectLaunch();
                    this.stickman.vx *= launchEval.boostFactor;
                    this.stickman.vy -= 60; // Smooth height kick
                    this.ui.addFloatingText(this.stickman.x - this.cameraX, this.stickman.y - 30, '⭐ PERFECT LAUNCH!', '#f59e0b');
                    this.ui.addBurstParticles(this.stickman.x - this.cameraX, this.stickman.y, '#fbbf24', 25);
                } else if (launchEval.boostFactor > 1.0) {
                    this.stickman.vx *= launchEval.boostFactor;
                }
            }
        }
    }

    checkCollisions() {
        // Collect Stars
        for (let i = 0; i < this.levelManager.stars.length; i++) {
            const s = this.levelManager.stars[i];
            if (s.active) {
                const dist = Utils.dist(this.stickman.x, this.stickman.y, s.x, s.y);
                if (dist < 34) {
                    s.active = false;
                    this.stars += 1;
                    Sound.playStar();
                    this.ui.addFloatingText(s.x - this.cameraX, s.y - 20, '+1 ⭐', '#fbbf24');
                    this.ui.addBurstParticles(s.x - this.cameraX, s.y, '#fbbf24', 12);
                }
            }
        }

        // Collect Chili Speed Boosters
        for (let i = 0; i < this.levelManager.chilis.length; i++) {
            const c = this.levelManager.chilis[i];
            if (c.active) {
                const dist = Utils.dist(this.stickman.x, this.stickman.y, c.x, c.y);
                if (dist < 36) {
                    c.active = false;
                    Sound.playChiliBoost();
                    // Balanced forward impulse boost
                    this.stickman.vx += 320;
                    this.stickman.vy = -240;
                    this.ui.addFloatingText(c.x - this.cameraX, c.y - 30, '🚀 CHILI BOOST!', '#ef4444');
                    this.ui.addBurstParticles(c.x - this.cameraX, c.y, '#ef4444', 20);
                }
            }
        }

        // Bouncy Leaf Trampolines Collision Check
        for (let i = 0; i < this.levelManager.leaves.length; i++) {
            const leaf = this.levelManager.leaves[i];
            if (leaf.active) {
                const dx = Math.abs(this.stickman.x - leaf.x);
                const dy = Math.abs(this.stickman.y - leaf.y);

                if (dx < 38 && dy < 22 && this.stickman.vy > 0) {
                    Sound.playBounce();
                    // Balanced vertical bounce impulse
                    this.stickman.vy = -Math.abs(this.stickman.vy) * 1.05 - 320;
                    this.stickman.vx += 110;
                    this.ui.addFloatingText(leaf.x - this.cameraX, leaf.y - 30, '🍃 BOING!', '#4ade80');
                    this.ui.addBurstParticles(leaf.x - this.cameraX, leaf.y, '#4ade80', 16);
                }
            }
        }

        // Hazard Collision: Water / Bottom Danger Line
        const dangerY = this.canvas.height * 0.88;
        if (this.stickman.y >= dangerY) {
            this.gameOver();
        }
    }

    gameOver() {
        if (this.state === 'GAME_OVER') return;
        this.state = 'GAME_OVER';
        Sound.playCrash();

        this.ui.addBurstParticles(this.stickman.x - this.cameraX, this.stickman.y, '#ef4444', 30);

        if (this.distance > this.highScore) {
            this.highScore = Math.floor(this.distance);
            localStorage.setItem('stickman_swing_high_score', this.highScore.toString());
        }
    }

    update(now) {
        const dt = Math.min((now - this.lastTime) / 1000, 0.08);
        this.lastTime = now;

        if (this.state === 'PLAYING') {
            // Update stickman physics with swing pumping & air glide
            this.stickman.update(dt, this.isPointerDown);

            // Continuously scan lock-on target peg ahead
            this.targetPeg = Physics.findTargetPeg(this.stickman.x, this.stickman.y, this.levelManager.pegs);

            // Smooth Camera Follow Tracking
            const targetCamX = this.stickman.x - this.canvas.width * 0.3;
            this.cameraX = Utils.lerp(this.cameraX, targetCamX, dt * 6);

            // Update Distance Score
            this.distance = Math.max(this.distance, (this.stickman.x - 120) / 30);

            // Level spawner & cleaner
            this.levelManager.update(this.cameraX, this.canvas.width, this.canvas.height);
            this.ui.update(dt);

            this.checkCollisions();
        }

        this.render();
        requestAnimationFrame(t => this.update(t));
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Environment & Parallax Background
        Graphics.drawBackground(this.ctx, this.canvas.width, this.canvas.height, this.cameraX);

        // Draw Lock-On Targeting Indicator on optimal overhead peg ahead
        if (this.state === 'PLAYING' && !this.stickman.isGrappling && this.targetPeg) {
            Graphics.drawLockOnTarget(this.ctx, this.targetPeg, this.cameraX, this.stickman.x, this.stickman.y);
        }

        // Draw Level Pegs, Stars, Boosters & Bouncy Leaves
        this.levelManager.draw(this.ctx, this.cameraX);

        // Draw Stickman Player & Curved Rope
        this.stickman.draw(this.ctx, this.cameraX);

        // Draw Overlay UI & Screens
        if (this.state === 'PLAYING') {
            this.ui.drawHUD(this.ctx, this.distance, this.stars, this.highScore);
        } else if (this.state === 'MENU') {
            this.ui.drawStartScreen(this.ctx, this.canvas.width, this.canvas.height);
        } else if (this.state === 'GAME_OVER') {
            this.ui.drawGameOverScreen(this.ctx, this.canvas.width, this.canvas.height, this.distance, this.stars, this.highScore);
        }
    }
}

// Global Initialization
window.addEventListener('load', () => {
    const canvas = document.getElementById('game-canvas');
    const container = document.getElementById('game-container');

    const game = new Game(canvas);

    function resize() {
        const rect = container.getBoundingClientRect();
        game.resize(rect.width, rect.height);
    }

    resize();
    window.addEventListener('resize', resize);

    // Event Listeners (Mouse, Touch, Keyboard)
    canvas.addEventListener('mousedown', (e) => { e.preventDefault(); game.onPointerDown(); });
    canvas.addEventListener('mouseup', (e) => { e.preventDefault(); game.onPointerUp(); });
    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); game.onPointerDown(); }, { passive: false });
    canvas.addEventListener('touchend', (e) => { e.preventDefault(); game.onPointerUp(); }, { passive: false });

    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space' || e.code === 'ArrowUp') {
            e.preventDefault();
            game.onPointerDown();
        }
    });

    window.addEventListener('keyup', (e) => {
        if (e.code === 'Space' || e.code === 'ArrowUp') {
            e.preventDefault();
            game.onPointerUp();
        }
    });

    // Start Game Engine Loop
    requestAnimationFrame(t => game.update(t));
});
