export class PinLock {
    constructor(x, y, pinCount = 3) {
        this.x = x;
        this.y = y;
        this.pinCount = pinCount;
        this.unlockedCount = 0;
        this.unlocked = false;
        this.shakeTimer = 0;
        this.pinHeights = Array(pinCount).fill(0); // 0 = locked, 1 = unlocked
    }

    reset() {
        this.unlockedCount = 0;
        this.unlocked = false;
        this.shakeTimer = 0;
        this.pinHeights.fill(0);
    }

    registerTimedPulse(isOnBeat) {
        if (this.unlocked) return;

        if (isOnBeat) {
            if (this.unlockedCount < this.pinCount) {
                this.unlockedCount += 1;
            }
            if (this.unlockedCount >= this.pinCount) {
                this.unlocked = true;
            }
        } else {
            this.shakeTimer = 0.35;
        }
    }

    update(dt = 0.016) {
        if (this.shakeTimer > 0) {
            this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        }

        for (let i = 0; i < this.pinCount; i++) {
            const target = i < this.unlockedCount ? 1 : 0;
            this.pinHeights[i] += (target - this.pinHeights[i]) * Math.min(1, dt * 10);
        }
    }

    draw(ctx) {
        const shakeX = this.shakeTimer > 0 ? Math.sin(this.shakeTimer * 45) * 4 : 0;
        const bx = this.x + shakeX;
        const by = this.y;
        const width = this.pinCount * 22 + 16;
        const height = 44;

        ctx.save();
        // Lock body
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = this.unlocked ? "#22c55e" : "#3b82f6";
        ctx.lineWidth = 2;
        ctx.fillRect(bx, by, width, height);
        ctx.strokeRect(bx, by, width, height);

        // Mechanical pins
        for (let i = 0; i < this.pinCount; i++) {
            const px = bx + 12 + i * 22;
            const lift = this.pinHeights[i] * 14;

            // Pin chamber
            ctx.fillStyle = "#1e293b";
            ctx.fillRect(px, by + 6, 12, 24);

            // Moving pin
            ctx.fillStyle = i < this.unlockedCount ? "#22c55e" : "#f59e0b";
            ctx.fillRect(px + 2, by + 16 - lift, 8, 14);
        }

        // Status label
        ctx.fillStyle = this.unlocked ? "#22c55e" : "#94a3b8";
        ctx.font = "bold 10px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(this.unlocked ? "UNLOCKED" : "LOCKED", bx + width / 2, by + height + 12);
        ctx.restore();
    }
}
