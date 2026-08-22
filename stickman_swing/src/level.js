// Procedural Endless Level Generator

class LevelManager {
    constructor() {
        this.pegs = [];
        this.stars = [];
        this.chilis = [];
        this.leaves = [];
        this.spawnDistanceX = 0;
    }

    reset(canvasHeight = 600) {
        this.pegs = [];
        this.stars = [];
        this.chilis = [];
        this.leaves = [];
        this.spawnDistanceX = 200;

        // Generate initial batch of overhead pegs and bouncy leaves
        for (let i = 0; i < 12; i++) {
            this.spawnNextPegGroup(canvasHeight);
        }
    }

    spawnNextPegGroup(canvasHeight = 600) {
        // Peg Spacing & Vertical Staggering
        const px = this.spawnDistanceX + Utils.randomRange(180, 260);
        const py = Utils.randomRange(110, 250);

        const peg = { x: px, y: py };
        this.pegs.push(peg);

        // Spawn Stars around or between pegs
        if (Math.random() < 0.8) {
            const numStars = Utils.randomInt(1, 3);
            for (let s = 0; s < numStars; s++) {
                this.stars.push({
                    x: px + (s * 45) - 30,
                    y: py + Utils.randomRange(60, 160),
                    active: true
                });
            }
        }

        // Spawn Chili Boosters occasionally
        if (Math.random() < 0.3) {
            this.chilis.push({
                x: px + 90,
                y: py + Utils.randomRange(40, 120),
                active: true
            });
        }

        // Spawn Bouncy Leaf Trampolines along lower danger altitudes
        if (Math.random() < 0.45) {
            this.leaves.push({
                x: px + Utils.randomRange(-40, 60),
                y: canvasHeight * 0.78,
                active: true
            });
        }

        this.spawnDistanceX = px;
    }

    update(cameraX, canvasWidth, canvasHeight) {
        // Ensure new pegs & items spawn ahead
        while (this.spawnDistanceX < cameraX + canvasWidth + 400) {
            this.spawnNextPegGroup(canvasHeight);
        }

        // Garbage collection of offscreen items behind camera
        const minX = cameraX - 250;
        this.pegs = this.pegs.filter(p => p.x > minX);
        this.stars = this.stars.filter(s => s.x > minX && s.active);
        this.chilis = this.chilis.filter(c => c.x > minX && c.active);
        this.leaves = this.leaves.filter(l => l.x > minX && l.active);
    }

    draw(ctx, cameraX) {
        // Draw Bouncy Leaf Trampoline Pads
        for (let i = 0; i < this.leaves.length; i++) {
            if (this.leaves[i].active) {
                Graphics.drawBouncyLeaf(ctx, this.leaves[i], cameraX);
            }
        }

        // Draw Overhead Pegs
        for (let i = 0; i < this.pegs.length; i++) {
            Graphics.drawPeg(ctx, this.pegs[i], cameraX);
        }

        // Draw Stars
        for (let i = 0; i < this.stars.length; i++) {
            if (this.stars[i].active) {
                Graphics.drawStar(ctx, this.stars[i], cameraX);
            }
        }

        // Draw Chilis
        for (let i = 0; i < this.chilis.length; i++) {
            if (this.chilis[i].active) {
                Graphics.drawChili(ctx, this.chilis[i], cameraX);
            }
        }
    }
}
