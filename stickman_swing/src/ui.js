// HUD Overlay, Particle Effects, Floating Texts & Menus

class FloatingText {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.text = '';
        this.color = '#fff';
        this.alpha = 1.0;
        this.active = false;
    }

    spawn(x, y, text, color = '#fbbf24') {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.alpha = 1.0;
        this.active = true;
    }

    update(dt) {
        this.y -= 60 * dt;
        this.alpha -= 1.2 * dt;
        if (this.alpha <= 0) this.active = false;
    }

    draw(ctx, cameraX) {
        const sx = this.x - cameraX;
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.font = '700 22px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeText(this.text, sx, this.y);
        ctx.fillText(this.text, sx, this.y);
        ctx.restore();
    }
}

class Particle {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.color = '#fff';
        this.size = 5;
        this.alpha = 1.0;
        this.active = false;
    }

    spawn(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = Utils.randomRange(-160, 160);
        this.vy = Utils.randomRange(-180, -40);
        this.color = color;
        this.size = Utils.randomRange(4, 8);
        this.alpha = 1.0;
        this.active = true;
    }

    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.vy += 320 * dt; // gravity
        this.alpha -= 1.6 * dt;
        if (this.alpha <= 0) this.active = false;
    }

    draw(ctx, cameraX) {
        const sx = this.x - cameraX;
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(sx, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class UI {
    constructor() {
        this.textPool = Utils.createPool(() => new FloatingText(), 15);
        this.particlePool = Utils.createPool(() => new Particle(), 40);
    }

    addFloatingText(x, y, text, color = '#fbbf24') {
        const ft = this.textPool.get();
        ft.spawn(x, y, text, color);
    }

    addBurstParticles(x, y, color, count = 12) {
        for (let i = 0; i < count; i++) {
            const p = this.particlePool.get();
            p.spawn(x, y, color);
        }
    }

    update(dt) {
        this.textPool.forEachActive(ft => ft.update(dt));
        this.particlePool.forEachActive(p => p.update(dt));
    }

    drawHUD(ctx, distance, stars, highScore) {
        const width = ctx.canvas.width;

        ctx.save();

        // Top Glass Container
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(16, 16, width - 32, 54, 16);
        ctx.fill();
        ctx.stroke();

        // Distance Traveled (Left)
        ctx.fillStyle = '#38bdf8';
        ctx.font = '700 18px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`📏 ${Math.floor(distance)}m`, 36, 50);

        // Stars Collected (Center)
        ctx.fillStyle = '#fbbf24';
        ctx.textAlign = 'center';
        ctx.fillText(`⭐ ${stars}`, width / 2, 50);

        // Best Distance (Right)
        ctx.fillStyle = '#a855f7';
        ctx.textAlign = 'right';
        ctx.fillText(`🏆 BEST: ${highScore}m`, width - 36, 50);

        ctx.restore();

        // Draw Active Floating Objects
        this.textPool.forEachActive(ft => ft.draw(ctx, 0)); // Floating text uses screen pos or world pos handled in spawn
        this.particlePool.forEachActive(p => p.draw(ctx, 0));
    }

    drawStartScreen(ctx, width, height) {
        ctx.save();
        ctx.fillStyle = 'rgba(2, 6, 23, 0.75)';
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = '#f8fafc';
        ctx.font = '900 42px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 15;
        ctx.fillText('🤸 STICKMAN SWING', width / 2, height * 0.35);

        ctx.shadowBlur = 0;
        ctx.font = '600 18px system-ui, sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('Tap & Hold to Grapple Vines | Release to Soar!', width / 2, height * 0.44);

        // Start Button
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.roundRect(width / 2 - 110, height * 0.56, 220, 64, 32);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 24px system-ui, sans-serif';
        ctx.fillText('TAP TO PLAY', width / 2, height * 0.56 + 40);

        ctx.restore();
    }

    drawGameOverScreen(ctx, width, height, finalDist, stars, highScore) {
        ctx.save();
        ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = '#ef4444';
        ctx.font = '900 44px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#dc2626';
        ctx.shadowBlur = 15;
        ctx.fillText('GAME OVER 💥', width / 2, height * 0.32);

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 22px system-ui, sans-serif';
        ctx.fillText(`Distance: ${Math.floor(finalDist)} meters`, width / 2, height * 0.44);
        ctx.fillText(`Stars Collected: ⭐ ${stars}`, width / 2, height * 0.50);
        ctx.fillText(`Personal Best: 🏆 ${highScore} meters`, width / 2, height * 0.56);

        // Play Again Button
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.roundRect(width / 2 - 110, height * 0.65, 220, 64, 32);
        ctx.fill();
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 24px system-ui, sans-serif';
        ctx.fillText('PLAY AGAIN', width / 2, height * 0.65 + 40);

        ctx.restore();
    }
}
