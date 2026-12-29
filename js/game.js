import { LEVELS } from "./levels.js";
import { Player } from "./player.js";
import { Renderer } from "./renderer.js";

export class Game {
    constructor(canvas, ui) {
        this.canvas = canvas;
        this.renderer = new Renderer(canvas);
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

    update(input, dt = 0.016) {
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

    draw(dt = 0.016) {
        this.renderer.draw(this.level, this.player, this.coins, dt);
    }
}
