export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.time = 0;

        // Ambient dust / spark particles in the mine
        this.particles = Array.from({ length: 28 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: 1 + Math.random() * 2,
            vx: (Math.random() - 0.5) * 0.35,
            vy: -0.15 - Math.random() * 0.4,
            alpha: 0.25 + Math.random() * 0.5
        }));
    }

    update(dt = 0.016) {
        this.time += dt;
        for (const p of this.particles) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -5) {
                p.y = this.canvas.height + 5;
                p.x = Math.random() * this.canvas.width;
            }
            if (p.x < 0) p.x = this.canvas.width;
            if (p.x > this.canvas.width) p.x = 0;
        }
    }

    drawMineBackground(baseColor = "#080f24") {
        const ctx = this.ctx;
        const { width, height } = this.canvas;

        // Deep underground gradient
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, "#040814");
        grad.addColorStop(0.5, baseColor);
        grad.addColorStop(1, "#050a18");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Distant rock strata / cavern silhouettes
        ctx.fillStyle = "rgba(15, 29, 64, 0.45)";
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, 140);
        ctx.lineTo(120, 110);
        ctx.lineTo(260, 165);
        ctx.lineTo(420, 95);
        ctx.lineTo(590, 150);
        ctx.lineTo(720, 105);
        ctx.lineTo(width, 135);
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        // Mine support beams (vertical + cross braces)
        ctx.fillStyle = "#162038";
        for (let x = 90; x < width; x += 220) {
            ctx.fillRect(x, 0, 14, height);
            ctx.fillStyle = "#1e2c4d";
            ctx.fillRect(x + 2, 0, 4, height);
            ctx.fillStyle = "#162038";
        }
        ctx.fillRect(0, 26, width, 12);

        // Ambient floating dust / sparks
        for (const p of this.particles) {
            ctx.fillStyle = `rgba(56, 189, 248, ${p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    drawSolenoid(x, y, width = 76, height = 42, energized = true, selected = false, label = "") {
        const ctx = this.ctx;
        const pulse = energized ? 0.55 + 0.45 * Math.sin(this.time * 6) : 0.2;

        // Highlight ring for currently selected node
        if (selected) {
            ctx.save();
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 3;
            ctx.shadowColor = "#fde047";
            ctx.shadowBlur = 12;
            ctx.strokeRect(x - 4, y - 4, width + 8, height + 8);
            ctx.restore();
        }

        // Housing
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = selected ? "#fde047" : "#3b82f6";
        ctx.lineWidth = 1.5;
        ctx.fillRect(x, y, width, height);
        ctx.strokeRect(x, y, width, height);

        // Copper / cobalt coil windings
        const coils = 7;
        const coilW = (width - 12) / coils;
        for (let i = 0; i < coils; i++) {
            const cx = x + 6 + i * coilW;
            ctx.fillStyle = energized
                ? `rgba(56, 189, 248, ${0.35 + pulse * 0.45})`
                : "#475569";
            ctx.fillRect(cx, y + 5, coilW - 2, height - 10);
        }

        // Animated electrical arc across the solenoid
        if (energized) {
            ctx.save();
            ctx.strokeStyle = `rgba(125, 211, 252, ${0.5 + 0.5 * Math.sin(this.time * 18)})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x + 4, y + height / 2);
            for (let i = 1; i <= 5; i++) {
                const ax = x + (width * i) / 6;
                const ay = y + height / 2 + Math.sin(this.time * 25 + i * 2) * 7;
                ctx.lineTo(ax, ay);
            }
            ctx.lineTo(x + width - 4, y + height / 2);
            ctx.stroke();
            ctx.restore();
        }

        if (label) {
            ctx.fillStyle = selected ? "#fde047" : "#94a3b8";
            ctx.font = "bold 11px Segoe UI, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(label, x + width / 2, y - 8);
        }
    }

    drawPlunger(x, y, travel = 24, phase = 0) {
        const ctx = this.ctx;
        const offset = ((Math.sin(this.time * 4 + phase) + 1) / 2) * travel;

        // Guide collar
        ctx.fillStyle = "#334155";
        ctx.fillRect(x - 10, y - 6, 20, 12);

        // Moving piston shaft
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(x - 4, y + 6, 8, 18 + offset);

        // Plunger head
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(x - 12, y + 24 + offset, 24, 10);
    }

    draw(
        level,
        player,
        coins,
        nodes = [],
        selectedNodeIndex = 0,
        dt = 0.016,
        beatPhase = 0,
        timingFeedback = null,
        pinLock = null,
        targetSequence = [],
        sequenceIndex = 0,
        disturbanceActive = false,
        empTimer = 0
    ) {
        this.update(dt);
        this.drawMineBackground(level.background);

        const ctx = this.ctx;

        // Draw connection lines between solenoid nodes
        if (nodes.length > 1) {
            ctx.save();
            for (let i = 0; i < nodes.length - 1; i++) {
                const a = nodes[i];
                const b = nodes[i + 1];
                const synced = i < sequenceIndex;
                ctx.strokeStyle = synced ? "#22c55e" : "rgba(59, 130, 246, 0.35)";
                ctx.lineWidth = synced ? 3 : 1.5;
                ctx.beginPath();
                ctx.moveTo(a.x + a.width, a.y + a.height / 2);
                ctx.lineTo(b.x, b.y + b.height / 2);
                ctx.stroke();
            }
            ctx.restore();
        }

        // Background mechanical solenoids & plungers
        nodes.forEach((node, idx) => {
            node.update(dt);
            node.draw(ctx, idx === selectedNodeIndex);
        });

        // Mechanical Pin Lock
        if (pinLock) {
            pinLock.update(dt);
            pinLock.draw(ctx);
        }

        // Synchronization progress bar
        if (targetSequence.length > 0) {
            const pct = Math.min(1, sequenceIndex / targetSequence.length);
            const barW = 140;
            const barX = this.canvas.width - barW - 20;
            const barY = 18;

            ctx.save();
            ctx.fillStyle = "#0f172a";
            ctx.fillRect(barX, barY, barW, 10);
            ctx.fillStyle = pct >= 1 ? "#22c55e" : "#38bdf8";
            ctx.fillRect(barX, barY, barW * pct, 10);
            ctx.strokeStyle = "#3b82f6";
            ctx.lineWidth = 1;
            ctx.strokeRect(barX, barY, barW, 10);

            ctx.fillStyle = "#e2e8f0";
            ctx.font = "bold 10px Segoe UI, sans-serif";
            ctx.textAlign = "right";
            ctx.fillText(
                `SYNC ${sequenceIndex}/${targetSequence.length} (${targetSequence.join("→")})`,
                barX + barW,
                barY + 22
            );
            ctx.restore();
        }

        // Rhythmic timing indicator (top-center beat ring)
        const beatX = this.canvas.width / 2;
        const beatY = 26;
        const ringRadius = 10 + (1 - beatPhase) * 14;
        ctx.save();
        ctx.strokeStyle = beatPhase < 0.15 || beatPhase > 0.85 ? "#fde047" : "rgba(56, 189, 248, 0.5)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(beatX, beatY, ringRadius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = beatPhase < 0.15 || beatPhase > 0.85 ? "#fde047" : "#38bdf8";
        ctx.beginPath();
        ctx.arc(beatX, beatY, 5, 0, Math.PI * 2);
        ctx.fill();

        if (timingFeedback && timingFeedback.timer > 0) {
            ctx.fillStyle = timingFeedback.color;
            ctx.font = "bold 14px Segoe UI, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(timingFeedback.text, beatX, beatY + 34);
        }
        ctx.restore();

        // Platforms
        ctx.fillStyle = "#1e3a8a";
        ctx.strokeStyle = "#3b82f6";
        ctx.lineWidth = 1;
        for (const p of level.platforms) {
            ctx.fillRect(p.x, p.y, p.width, p.height);
            ctx.strokeRect(p.x, p.y, p.width, p.height);
        }

        // Hazards (energized spikes)
        ctx.fillStyle = "#f72585";
        for (const h of level.hazards) {
            ctx.fillRect(h.x, h.y, h.width, h.height);
        }

        // Coins (bobbing + shine)
        for (let i = 0; i < coins.length; i++) {
            const coin = coins[i];
            if (coin.collected) continue;
            const bob = Math.sin(this.time * 4 + i) * 3;
            ctx.fillStyle = "#ffd166";
            ctx.beginPath();
            ctx.arc(coin.x, coin.y + bob, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fff3b0";
            ctx.beginPath();
            ctx.arc(coin.x - 2, coin.y + bob - 2, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        // Goal portal (pulsing energy)
        const g = level.goal;
        const portalPulse = 0.7 + 0.3 * Math.sin(this.time * 5);
        ctx.save();
        ctx.fillStyle = `rgba(56, 189, 248, ${portalPulse})`;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 14;
        ctx.fillRect(g.x, g.y, g.width, g.height);
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 2;
        ctx.strokeRect(g.x + 4, g.y + 4, g.width - 8, g.height - 8);
        ctx.restore();

        // Player
        player.draw(ctx);

        // Beginner hint banner (if level defines one)
        if (level.hint) {
            ctx.save();
            ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
            ctx.font = "12px Segoe UI, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(level.hint, this.canvas.width / 2, this.canvas.height - 34);
            ctx.restore();
        }

        // Magnetic disturbance warning effects
        if (disturbanceActive) {
            const flash = 0.35 + 0.35 * Math.sin(this.time * 16);
            ctx.save();

            // Flashing warning border
            ctx.strokeStyle = `rgba(239, 68, 68, ${flash + 0.25})`;
            ctx.lineWidth = 6;
            ctx.strokeRect(3, 3, this.canvas.width - 6, this.canvas.height - 6);

            // Subtle static interference lines
            ctx.fillStyle = "rgba(248, 113, 113, 0.12)";
            for (let i = 0; i < 6; i++) {
                const sy = ((this.time * 180 + i * 75) % this.canvas.height);
                ctx.fillRect(0, sy, this.canvas.width, 2);
            }

            // Warning banner
            ctx.fillStyle = `rgba(239, 68, 68, ${0.75 + 0.25 * Math.sin(this.time * 14)})`;
            ctx.font = "bold 13px Segoe UI, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("⚠ MAGNETIC DISTURBANCE DETECTED", this.canvas.width / 2, this.canvas.height - 14);
            ctx.restore();
        }

        // EMP shockwave effect
        if (empTimer > 0) {
            const progress = 1 - empTimer / 1.2;
            const radius = progress * Math.max(this.canvas.width, this.canvas.height);
            ctx.save();
            ctx.strokeStyle = `rgba(125, 211, 252, ${1 - progress})`;
            ctx.lineWidth = 6 * (1 - progress) + 1;
            ctx.beginPath();
            ctx.arc(this.canvas.width / 2, this.canvas.height / 2, radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
    }
}
