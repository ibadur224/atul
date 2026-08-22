// Stickman Character Controller & Procedural Joint Kinematics

const charHeadImage = new Image();
charHeadImage.src = '../char/char1.png';
charHeadImage.onerror = () => {
    if (!charHeadImage.src.includes('char/char1.png')) {
        charHeadImage.src = 'char/char1.png';
    }
};

class Stickman {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 320;
        this.vy = -180;
        this.angle = 0;
        this.spinAngle = 0;
        this.theta = 0;
        this.omega = 0;

        this.attachedPeg = null;
        this.ropeLength = 0;
        this.isGrappling = false;

        this.limbPhase = 0;
        this.trailTimer = 0;
        this.isSuperFlashing = false;
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 320;
        this.vy = -180;
        this.angle = 0;
        this.spinAngle = 0;
        this.theta = 0;
        this.omega = 0;
        this.attachedPeg = null;
        this.ropeLength = 0;
        this.isGrappling = false;
        this.limbPhase = 0;
        this.isSuperFlashing = false;
    }

    attachToPeg(peg) {
        Physics.attachGrapple(this, peg);
    }

    detachRope() {
        if (this.isGrappling) {
            this.attachedPeg = null;
            this.isGrappling = false;
            Sound.playRelease();
        }
    }

    update(dt, isHolding = false) {
        if (this.isGrappling && this.attachedPeg) {
            Physics.updateSwinging(this, dt, isHolding);
        } else {
            Physics.updateFreefall(this, dt, isHolding);
        }

        this.limbPhase += dt * 14;
    }

    draw(ctx, cameraX) {
        const screenX = this.x - cameraX;
        const screenY = this.y;

        ctx.save();
        ctx.translate(screenX, screenY);

        // Rotation: Swing angle when attached, or Somersault Spin Angle when soaring free
        const renderAngle = this.isGrappling ? (this.angle + Math.PI / 2) : (this.angle + Math.PI / 2 + this.spinAngle);
        ctx.rotate(renderAngle);

        // Scale Up Stickman Character (1.6x Bigger)
        ctx.scale(1.6, 1.6);

        // High Speed Motion Glow Aura
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (speed > 550) {
            ctx.shadowColor = '#fbbf24';
            ctx.shadowBlur = 18;
        }

        ctx.strokeStyle = '#f8fafc';
        ctx.fillStyle = '#f8fafc';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';

        // Torso (Body Spine Line)
        const torsoTopY = -8;
        ctx.beginPath();
        ctx.moveTo(0, torsoTopY);
        ctx.lineTo(0, 18);
        ctx.stroke();

        // Arms Kinematics
        ctx.beginPath();
        if (this.isGrappling) {
            // Reaching UP towards rope with flexed joints
            ctx.moveTo(0, torsoTopY + 2); ctx.lineTo(-14, -26);
            ctx.moveTo(0, torsoTopY + 2); ctx.lineTo(14, -26);
        } else {
            // Superhero Flying / Somersault Pose
            const armWiggle = Math.sin(this.limbPhase) * 8;
            ctx.moveTo(0, torsoTopY + 2); ctx.lineTo(-18, -2 + armWiggle);
            ctx.moveTo(0, torsoTopY + 2); ctx.lineTo(18, -2 - armWiggle);
        }
        ctx.stroke();

        // Legs Kinematics
        ctx.beginPath();
        if (this.isGrappling) {
            // Tucked momentum swinging legs
            const legSwing = Math.sin(this.limbPhase * 0.8) * 14;
            ctx.moveTo(0, 18); ctx.lineTo(-12 + legSwing, 36);
            ctx.moveTo(0, 18); ctx.lineTo(12 - legSwing, 36);
        } else {
            // Running/jumping split legs in air
            const legSplit = Math.sin(this.limbPhase) * 16;
            ctx.moveTo(0, 18); ctx.lineTo(-14, 36 + legSplit);
            ctx.moveTo(0, 18); ctx.lineTo(14, 36 - legSplit);
        }
        ctx.stroke();

        // Head (Bare Character PNG Cutout from char/char1.png, connected at neck/torsoTopY)
        const headW = 32;
        const headH = 50;

        if (charHeadImage.complete && charHeadImage.naturalWidth !== 0) {
            // Draw bare transparent image directly with neck positioned seamlessly at torsoTopY
            ctx.drawImage(charHeadImage, -headW / 2, torsoTopY - headH + 8, headW, headH);
        } else {
            // Fallback stickman circle head
            ctx.beginPath();
            ctx.arc(0, torsoTopY - 12, 12, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();

        // Draw Curved Flexible Rope
        if (this.isGrappling && this.attachedPeg) {
            Graphics.drawRope(ctx, this.attachedPeg.x, this.attachedPeg.y, this.x, this.y, cameraX, true);
        }
    }
}
