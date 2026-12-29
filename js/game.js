import { LEVELS } from "./levels.js";
import { Player } from "./player.js";

export class Game {
    constructor(canvas, ui) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.ui = ui;

        this.currentLevelIndex = 0;
        this.score = 0;
        this.lives = 3;
        this.paused = false;

        this.player = new Player(0, 0);
        this.coins = [];
        this.level = null;

        this.loadLevel(this.currentLevelIndex);
    }

    loadLevel(index) {
        this.currentLevelIndex = index;
        this.level = LEVELS[index];
        this.player.reset(this.level.spawn.x, this.level.spawn.y);
        this.coins = this.level.coins.map((c) => ({ ...c, collected: false }));
        this.paused = false;
        this.ui.hideOverlay();
        this.updateHud();
    }

    restartLevel() {
        this.loadLevel(this.currentLevelIndex);
    }

    restartGame() {
        this.score = 0;
        this.lives = 3;
        this.loadLevel(0);
    }

    updateHud() {
        this.ui.levelDisplay.textContent = `${this.currentLevelIndex + 1} / ${LEVELS.length}`;
        this.ui.scoreDisplay.textContent = this.score;
        this.ui.livesDisplay.textContent = this.lives;
    }

    handlePlayerHit() {
        this.lives -= 1;
        this.updateHud();

        if (this.lives <= 0) {
            this.paused = true;
            this.ui.showOverlay(
                "Game Over",
                `Final Score: ${this.score}. Better luck next time!`,
                "Play Again",
                () => this.restartGame()
            );
        } else {
            this.player.reset(this.level.spawn.x, this.level.spawn.y);
        }
    }

    update(input) {
        if (this.paused) return;

        const fellOff = this.player.update(
            input,
            this.level.platforms,
            this.canvas.width,
            this.canvas.height
        );

        if (fellOff) {
            this.handlePlayerHit();
            return;
        }

        // Check hazard collisions
        for (const h of this.level.hazards) {
            if (this.player.intersects(h)) {
                this.handlePlayerHit();
                return;
            }
        }

        // Check coin collection
        for (const coin of this.coins) {
            if (coin.collected) continue;
            const coinRect = { x: coin.x - 10, y: coin.y - 10, width: 20, height: 20 };
            if (this.player.intersects(coinRect)) {
                coin.collected = true;
                this.score += 100;
                this.updateHud();
            }
        }

        // Check goal reached
        if (this.player.intersects(this.level.goal)) {
            this.paused = true;
            const isLastLevel = this.currentLevelIndex >= LEVELS.length - 1;

            if (isLastLevel) {
                this.ui.showOverlay(
                    "You Win!",
                    `You completed all ${LEVELS.length} levels with a score of ${this.score}!`,
                    "Play Again",
                    () => this.restartGame()
                );
            } else {
                this.ui.showOverlay(
                    `${this.level.name} Complete!`,
                    "Ready for the next level?",
                    "Next Level",
                    () => this.loadLevel(this.currentLevelIndex + 1)
                );
            }
        }
    }

    draw() {
        const ctx = this.ctx;
        ctx.fillStyle = this.level.background;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw platforms
        ctx.fillStyle = "#3a3a52";
        for (const p of this.level.platforms) {
            ctx.fillRect(p.x, p.y, p.width, p.height);
        }

        // Draw hazards
        ctx.fillStyle = "#f72585";
        for (const h of this.level.hazards) {
            ctx.fillRect(h.x, h.y, h.width, h.height);
        }

        // Draw coins
        ctx.fillStyle = "#ffd166";
        for (const coin of this.coins) {
            if (coin.collected) continue;
            ctx.beginPath();
            ctx.arc(coin.x, coin.y, 9, 0, Math.PI * 2);
            ctx.fill();
        }

        // Draw goal portal
        const g = this.level.goal;
        ctx.fillStyle = "#72efdd";
        ctx.fillRect(g.x, g.y, g.width, g.height);

        // Draw player
        this.player.draw(ctx);
    }
}
