export class CobaltSolenoid {
    constructor({ id, x, y, width = 72, height = 38, active = true, travel = 20, phase = 0 }) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.active = active;
        this.travel = travel;
        this.phase = phase;
        this.time = 0;
        this.energy = active ? 1 : 0;
        this.plungerPos = active ? travel : 0;
        this.plungerVel = 0;
        this.pulseIntensity = 0;
        this.cooldown = 0.45;
        this.cooldownTimer = 0;
    }

    triggerPulse() {
        if (this.cooldownTimer > 0) return false;
        this.active = true;
        this.pulseIntensity = 1;
        this.cooldownTimer = this.cooldown;
        // Drive the magnetic plunger downward with a strong impulse
        this.plungerVel += 260;
        return true;
    }

    toggle() {
        this.active = !this.active;
    }

    activate() {
        this.active = true;
    }

    deactivate() {
        this.active = false;
    }

    contains(px, py) {
        return (
            px >= this.x &&
            px <= this.x + this.width &&
            py >= this.y &&
            py <= this.y + this.height
        );
    }

    update(dt = 0.016) {
        this.time += dt;
        if (this.cooldownTimer > 0) {
            this.cooldownTimer = Math.max(0, this.cooldownTimer - dt);
        }
        if (this.pulseIntensity > 0) {
            this.pulseIntensity = Math.max(0, this.pulseIntensity - dt * 2.4);
        }

        const targetEnergy = this.active ? 1 : 0;
        this.energy += (targetEnergy - this.energy) * Math.min(1, dt * 8);

        // Smooth spring-damped plunger movement connected to solenoid activation
        const targetPos = this.active
            ? this.travel * (0.75 + 0.25 * Math.sin(this.time * 5 + this.phase))
            : 0;
        const stiffness = this.active ? 120 : 85;
        const damping = this.active ? 14 : 12;

        const force = (targetPos - this.plungerPos) * stiffness;
        this.plungerVel += (force - this.plungerVel * damping) * dt;
        this.plungerPos = Math.max(0, Math.min(this.travel * 1.1, this.plungerPos + this.plungerVel * dt));
    }

    draw(ctx, selected = false) {
        const pulse = this.active ? 0.55 + 0.45 * Math.sin(this.time * 6) : 0.15;

        // Highlight ring for currently selected node
        if (selected) {
            ctx.save();
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 3;
            ctx.shadowColor = "#fde047";
            ctx.shadowBlur = 12;
            ctx.strokeRect(this.x - 4, this.y - 4, this.width + 8, this.height + 8);
            ctx.restore();
        }

        // Housing
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = selected ? "#fde047" : "#3b82f6";
        ctx.lineWidth = 1.5;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeRect(this.x, this.y, this.width, this.height);

        // Magnetic coils
        const coils = 7;
        const coilW = (this.width - 14) / coils;
        const glowBoost = this.pulseIntensity * 0.45;
        for (let i = 0; i < coils; i++) {
            const cx = this.x + 7 + i * coilW;
            ctx.fillStyle = this.active
                ? `rgba(56, 189, 248, ${Math.min(1, 0.35 + pulse * 0.45 + glowBoost)})`
                : "#475569";
            ctx.fillRect(cx, this.y + 6, coilW - 2, this.height - 12);
        }

        // Animated electrical arc when active
        if (this.active) {
            ctx.save();
            ctx.strokeStyle = `rgba(125, 211, 252, ${Math.min(1, 0.5 + 0.5 * Math.sin(this.time * 18) + this.pulseIntensity * 0.5)})`;
            ctx.lineWidth = 1.5 + this.pulseIntensity * 2;
            ctx.beginPath();
            ctx.moveTo(this.x + 4, this.y + this.height / 2);
            for (let i = 1; i <= 5; i++) {
                const ax = this.x + (this.width * i) / 6;
                const ay = this.y + this.height / 2 + Math.sin(this.time * 25 + i * 2) * (7 + this.pulseIntensity * 5);
                ctx.lineTo(ax, ay);
            }
            ctx.lineTo(this.x + this.width - 4, this.y + this.height / 2);
            ctx.stroke();
            ctx.restore();
        }

        // Cooldown bar along bottom of housing
        if (this.cooldownTimer > 0) {
            const ratio = this.cooldownTimer / this.cooldown;
            ctx.fillStyle = "#f59e0b";
            ctx.fillRect(this.x + 2, this.y + this.height - 3, (this.width - 4) * ratio, 2);
        }

        // Activation indicator LED
        ctx.fillStyle = this.active ? "#22c55e" : "#ef4444";
        ctx.beginPath();
        ctx.arc(this.x + this.width - 7, this.y + 7, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Node label
        if (this.id) {
            ctx.fillStyle = selected ? "#fde047" : "#94a3b8";
            ctx.font = "bold 11px Segoe UI, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(this.id, this.x + this.width / 2, this.y - 8);
        }

        // Independent plunger
        const px = this.x + this.width / 2;
        const py = this.y + this.height;
        const offset = this.plungerPos;

        ctx.fillStyle = "#334155";
        ctx.fillRect(px - 10, py - 6, 20, 12);

        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(px - 4, py + 6, 8, 18 + offset);

        ctx.fillStyle = this.active ? "#38bdf8" : "#64748b";
        ctx.fillRect(px - 12, py + 24 + offset, 24, 10);
    }
}
