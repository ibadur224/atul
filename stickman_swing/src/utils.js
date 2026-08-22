// Canvas roundRect Polyfill for cross-browser compatibility
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
        let r = typeof radii === 'number' ? radii : (Array.isArray(radii) ? radii[0] : 0);
        r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
        this.moveTo(x + r, y);
        this.arcTo(x + w, y, x + w, y + h, r);
        this.arcTo(x + w, y + h, x, y + h, r);
        this.arcTo(x, y + h, x, y, r);
        this.arcTo(x, y, x + w, y, r);
        this.closePath();
        return this;
    };
}

const Utils = {
    randomRange(min, max) {
        return Math.random() * (max - min) + min;
    },

    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    randomChoice(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    },

    clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    },

    lerp(start, end, amt) {
        return (1 - amt) * start + amt * end;
    },

    dist(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    },

    angleBetween(x1, y1, x2, y2) {
        return Math.atan2(y2 - y1, x2 - x1);
    },

    // Simple Object Pool Pattern for 60FPS zero GC stutter performance
    createPool(factory, initialSize = 25) {
        const pool = [];
        for (let i = 0; i < initialSize; i++) {
            const obj = factory();
            obj.active = false;
            pool.push(obj);
        }

        return {
            get() {
                for (let i = 0; i < pool.length; i++) {
                    if (!pool[i].active) {
                        pool[i].active = true;
                        return pool[i];
                    }
                }
                const newObj = factory();
                newObj.active = true;
                pool.push(newObj);
                return newObj;
            },
            release(obj) {
                obj.active = false;
            },
            forEachActive(cb) {
                for (let i = 0; i < pool.length; i++) {
                    if (pool[i].active) cb(pool[i]);
                }
            },
            clear() {
                for (let i = 0; i < pool.length; i++) {
                    pool[i].active = false;
                }
            }
        };
    }
};
