// Balanced Polar Pendulum Physics & Momentum Engine

class PhysicsEngine {
    constructor() {
        this.gravity = 1100; // Balanced arcade gravity
        this.airDrag = 0.9985;
    }

    // Initialize polar pendulum parameters when grappling onto a peg
    attachGrapple(stickman, peg) {
        stickman.attachedPeg = peg;
        stickman.isGrappling = true;

        const dx = stickman.x - peg.x;
        const dy = stickman.y - peg.y;
        stickman.ropeLength = Math.max(80, Math.sqrt(dx * dx + dy * dy));

        // Calculate initial pendulum angle theta (0 is straight down)
        stickman.theta = Math.atan2(dx, dy);

        // Convert incoming Cartesian velocity (vx, vy) to initial angular velocity omega
        const cosT = Math.cos(stickman.theta);
        const sinT = Math.sin(stickman.theta);
        const tangentialVel = stickman.vx * cosT - stickman.vy * sinT;

        // Smooth minimum forward momentum threshold
        stickman.omega = tangentialVel / stickman.ropeLength;
        if (stickman.omega > 0 && stickman.omega < 1.0) {
            stickman.omega = 1.2; // Gentle forward start kick
        }

        stickman.spinAngle = 0;
        Sound.playGrapple();
    }

    // Polar pendulum differential integration with controlled Swing Pumping
    updateSwinging(stickman, dt, isHolding = true) {
        if (!stickman.attachedPeg) return;

        const peg = stickman.attachedPeg;
        const R = stickman.ropeLength;

        // Angular acceleration: alpha = -(g / R) * sin(theta)
        let alpha = -(this.gravity / R) * Math.sin(stickman.theta);

        // --- CONTROLLED SWING PUMPING ---
        if (isHolding && stickman.omega > 0) {
            const pumpTorque = 2.0; // Balanced smooth torque boost
            alpha += pumpTorque * Math.cos(stickman.theta);
        }

        // Integrate angular velocity & angle
        stickman.omega += alpha * dt;
        stickman.omega *= Math.pow(this.airDrag, dt * 60);

        stickman.theta += stickman.omega * dt;

        // Reel-in rope slightly towards ideal radius (~180px)
        if (R > 180) {
            stickman.ropeLength = Math.max(180, R - 45 * dt);
        }

        // Calculate EXACT smooth Cartesian position (Zero position snapping)
        stickman.x = peg.x + stickman.ropeLength * Math.sin(stickman.theta);
        stickman.y = peg.y + stickman.ropeLength * Math.cos(stickman.theta);

        // Calculate EXACT smooth Cartesian velocity vector
        const cosT = Math.cos(stickman.theta);
        const sinT = Math.sin(stickman.theta);
        stickman.vx = stickman.omega * stickman.ropeLength * cosT;
        stickman.vy = -stickman.omega * stickman.ropeLength * sinT;

        // Align body angle along velocity direction
        stickman.angle = Math.atan2(stickman.vy, stickman.vx);
    }

    // Evaluate release timing quality (Perfect Release at forward bottom arc)
    evaluateLaunchQuality(stickman) {
        if (!stickman.attachedPeg) return { isPerfect: false, boostFactor: 1.0 };

        const thetaDeg = stickman.theta * 180 / Math.PI;
        const isForwardMoving = stickman.omega > 0.8 && stickman.vx > 150;
        const isOptimalArc = thetaDeg >= 10 && thetaDeg <= 65;

        if (isForwardMoving && isOptimalArc) {
            return { isPerfect: true, boostFactor: 1.22 }; // Balanced launch boost
        } else if (isForwardMoving) {
            return { isPerfect: false, boostFactor: 1.08 };
        }

        return { isPerfect: false, boostFactor: 1.0 };
    }

    // Freefall physics with subtle Aerodynamic Air Lift/Glide when holding
    updateFreefall(stickman, dt, isHolding = false) {
        let currentGravity = this.gravity;

        // Air Glide Lift: Holding while in freefall gives balanced float
        if (isHolding && stickman.vy > -80) {
            currentGravity = this.gravity * 0.50; // 50% gravity reduction
            stickman.vx += 70 * dt; // Balanced forward air thrust
        }

        stickman.vy += currentGravity * dt;

        // Damped air drag to keep speed well-controlled
        stickman.vx *= Math.pow(0.9985, dt * 60);
        stickman.vy *= Math.pow(0.9985, dt * 60);

        stickman.x += stickman.vx * dt;
        stickman.y += stickman.vy * dt;

        // Smooth Somersault Rotation in flight
        if (Math.abs(stickman.vx) > 120) {
            stickman.spinAngle += (stickman.vx > 0 ? 1 : -1) * dt * 7;
        } else {
            stickman.angle = Math.atan2(stickman.vy, stickman.vx);
        }
    }

    // Smart Overhead Lock-on Peg search algorithm
    findTargetPeg(stickmanX, stickmanY, pegs) {
        let bestPeg = null;
        let bestScore = Infinity;

        for (let i = 0; i < pegs.length; i++) {
            const p = pegs[i];
            const dx = p.x - stickmanX;
            const dy = p.y - stickmanY;

            if (dx > -30 && dx < 580 && dy < 120 && dy > -520) {
                const dist = Math.sqrt(dx * dx + dy * dy);
                const idealDx = 220;
                const forwardBias = Math.abs(dx - idealDx) * 0.4;
                const score = dist + forwardBias;

                if (score < bestScore) {
                    bestScore = score;
                    bestPeg = p;
                }
            }
        }

        return bestPeg;
    }
}

const Physics = new PhysicsEngine();
