// Procedural Vector Graphics Renderer (0KB External Assets)

const Graphics = {
    drawBackground(ctx, width, height, cameraX) {
        // Sky Gradient (Cyber Sunset / Twilight Mood)
        const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
        skyGrad.addColorStop(0, '#0f172a');
        skyGrad.addColorStop(0.4, '#1e1b4b');
        skyGrad.addColorStop(0.75, '#431407');
        skyGrad.addColorStop(1, '#020617');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, height);

        // Distant Parallax Stars
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        for (let i = 0; i < 35; i++) {
            const sx = (i * 137 + cameraX * 0.05) % width;
            const sy = (i * 73) % (height * 0.45);
            ctx.beginPath();
            ctx.arc(sx, sy, (i % 3 === 0) ? 2 : 1, 0, Math.PI * 2);
            ctx.fill();
        }

        // Layer 1: Distant Mountain Silhouettes (Parallax speed 0.15)
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        const mOffset = (cameraX * 0.15) % width;
        ctx.moveTo(-mOffset, height * 0.85);
        for (let x = -mOffset; x <= width + 200; x += 150) {
            const my = height * 0.55 + Math.sin(x * 0.005) * 60;
            ctx.lineTo(x, my);
        }
        ctx.lineTo(width + 200, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fill();

        // Layer 2: Futuristic City Towers (Parallax speed 0.35)
        ctx.fillStyle = '#31103f';
        const bOffset = (cameraX * 0.35) % 160;
        for (let bx = -bOffset - 160; bx < width + 160; bx += 80) {
            const bh = 140 + Math.sin(bx * 0.02) * 50;
            ctx.fillRect(bx, height * 0.85 - bh, 65, bh);
            // Window glow dots
            ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
            ctx.fillRect(bx + 12, height * 0.85 - bh + 20, 10, 15);
            ctx.fillRect(bx + 35, height * 0.85 - bh + 50, 10, 15);
            ctx.fillStyle = '#31103f';
        }

        // Bottom Lava / Water Danger Hazard Surface
        const waterY = height * 0.90;
        const waterGrad = ctx.createLinearGradient(0, waterY, 0, height);
        waterGrad.addColorStop(0, '#dc2626');
        waterGrad.addColorStop(0.5, '#991b1b');
        waterGrad.addColorStop(1, '#450a0a');
        ctx.fillStyle = waterGrad;
        ctx.fillRect(0, waterY, width, height - waterY);

        // Animated Water/Lava Waves
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 3;
        ctx.beginPath();
        const time = Date.now() * 0.004;
        for (let x = 0; x <= width; x += 20) {
            const wy = waterY + Math.sin(x * 0.02 + time) * 6;
            if (x === 0) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
        }
        ctx.stroke();
    },

    // Overhead Grapple Peg Ring
    drawPeg(ctx, peg, cameraX) {
        const screenX = peg.x - cameraX;
        const screenY = peg.y;

        ctx.save();
        ctx.translate(screenX, screenY);

        // Outer Glow Pulse
        const pulse = 1 + Math.sin(Date.now() * 0.006 + peg.x) * 0.15;
        const glowGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, 28 * pulse);
        glowGrad.addColorStop(0, 'rgba(56, 189, 248, 0.8)');
        glowGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 28 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Steel Outer Ring
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner Golden Core
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    },

    // Lock-on Target Reticle Indicator
    drawLockOnTarget(ctx, peg, cameraX, stickmanX, stickmanY) {
        if (!peg) return;

        const pX = peg.x - cameraX;
        const sX = stickmanX - cameraX;

        ctx.save();

        // Laser Guide Line from stickman to target peg
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(sX, stickmanY);
        ctx.lineTo(pX, peg.y);
        ctx.stroke();

        // Rotating Targeting Reticle Circle
        ctx.translate(pX, peg.y);
        const rot = Date.now() * 0.008;
        ctx.rotate(rot);

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#0ea5e9';
        ctx.shadowBlur = 12;

        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.stroke();

        // Reticle Crosshair ticks
        for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI) / 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(angle) * 20, Math.sin(angle) * 20);
            ctx.lineTo(Math.cos(angle) * 30, Math.sin(angle) * 30);
            ctx.stroke();
        }

        ctx.restore();
    },

    // Rope Line between Peg and Stickman with subtle tension curve
    drawRope(ctx, pegX, pegY, stickmanX, stickmanY, cameraX, isAttached) {
        if (!isAttached) return;

        const pX = pegX - cameraX;
        const sX = stickmanX - cameraX;

        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#0ea5e9';
        ctx.shadowBlur = 12;

        // Quadratic curve sag for elastic/realistic rope aesthetic
        const midX = (pX + sX) / 2;
        const midY = (pegY + stickmanY) / 2 + 10;

        ctx.beginPath();
        ctx.moveTo(pX, pegY);
        ctx.quadraticCurveTo(midX, midY, sX, stickmanY);
        ctx.stroke();

        // Inner glowing core line
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(pX, pegY);
        ctx.quadraticCurveTo(midX, midY, sX, stickmanY);
        ctx.stroke();

        ctx.restore();
    },

    // Bouncy Leaf Trampoline Pad
    drawBouncyLeaf(ctx, leaf, cameraX) {
        const lx = leaf.x - cameraX;
        const ly = leaf.y;

        ctx.save();
        ctx.translate(lx, ly);

        // Green Leaf Glow
        ctx.fillStyle = 'rgba(74, 222, 128, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 36, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Leaf Body
        const leafGrad = ctx.createLinearGradient(0, -10, 0, 10);
        leafGrad.addColorStop(0, '#4ade80');
        leafGrad.addColorStop(1, '#15803d');
        ctx.fillStyle = leafGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, 32, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#86efac';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Center Spine Vein
        ctx.strokeStyle = '#166534';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-24, 0);
        ctx.lineTo(24, 0);
        ctx.stroke();

        ctx.restore();
    },

    // Star Collectible
    drawStar(ctx, star, cameraX) {
        const sx = star.x - cameraX;
        const sy = star.y;

        ctx.save();
        ctx.translate(sx, sy);
        const rot = Date.now() * 0.003;
        ctx.rotate(rot);

        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;

        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            ctx.lineTo(Math.cos((18 + i * 72) * Math.PI / 180) * 14, -Math.sin((18 + i * 72) * Math.PI / 180) * 14);
            ctx.lineTo(Math.cos((54 + i * 72) * Math.PI / 180) * 6, -Math.sin((54 + i * 72) * Math.PI / 180) * 6);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    },

    // Chili Speed Booster
    drawChili(ctx, chili, cameraX) {
        const cx = chili.x - cameraX;
        const cy = chili.y;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1.2, 1.2);

        // Flame Glow
        ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();

        // Chili Body
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(-10, -4);
        ctx.quadraticCurveTo(0, 12, 14, 0);
        ctx.quadraticCurveTo(4, 14, -10, -4);
        ctx.fill();

        // Green Stem
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(-12, -8, 5, 5);

        ctx.restore();
    }
};
