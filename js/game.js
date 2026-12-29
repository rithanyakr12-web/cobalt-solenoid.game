import { LEVELS } from "./levels.js";
import { Player } from "./player.js";
import { Renderer } from "./renderer.js";
import { CobaltSolenoid } from "./solenoid.js";

export const GAME_STATES = {
    MENU: "MENU",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    VICTORY: "VICTORY",
    GAME_OVER: "GAME_OVER"
};

export class Game {
    constructor(canvas, ui) {
        this.canvas = canvas;
        this.renderer = new Renderer(canvas);
        this.ui = ui;

        this.currentLevelIndex = 0;
        this.score = 0;
        this.lives = 3;
        this.state = GAME_STATES.MENU;

        this.player = new Player(0, 0);
        this.coins = [];
        this.nodes = [];
        this.selectedNodeIndex = 0;
        this.level = null;

        this.loadLevel(0, GAME_STATES.MENU);
        this.showMenu();
    }

    setState(newState) {
        this.state = newState;
    }

    showMenu() {
        this.setState(GAME_STATES.MENU);
        this.ui.showOverlay(
            "COBALT RUNNER",
            "Navigate the mine, collect coins, and reach the portal across 4 levels.",
            "Start Game",
            () => this.startGame()
        );
    }

    startGame() {
        this.score = 0;
        this.lives = 3;
        this.loadLevel(0, GAME_STATES.PLAYING);
    }

    togglePause() {
        if (this.state === GAME_STATES.PLAYING) {
            this.setState(GAME_STATES.PAUSED);
            this.ui.showOverlay(
                "Paused",
                "Take a breather. Ready to continue?",
                "Resume",
                () => this.resumeGame()
            );
        } else if (this.state === GAME_STATES.PAUSED) {
            this.resumeGame();
        }
    }

    resumeGame() {
        this.setState(GAME_STATES.PLAYING);
        this.ui.hideOverlay();
    }

    loadLevel(index, nextState = GAME_STATES.PLAYING) {
        this.currentLevelIndex = index;
        this.level = LEVELS[index];
        this.player.reset(this.level.spawn.x, this.level.spawn.y);
        this.coins = this.level.coins.map((c) => ({ ...c, collected: false }));
        const nodeDefs = this.level.nodes || [
            { id: "N1", x: 52, y: 54, width: 72, height: 38, active: true, phase: 0 },
            { id: "N2", x: 364, y: 54, width: 72, height: 38, active: true, phase: Math.PI / 2 },
            { id: "N3", x: 660, y: 54, width: 72, height: 38, active: true, phase: Math.PI }
        ];
        this.nodes = nodeDefs.map((def) => new CobaltSolenoid(def));
        this.selectedNodeIndex = 0;
        this.setState(nextState);
        if (nextState === GAME_STATES.PLAYING) {
            this.ui.hideOverlay();
        }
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
            this.setState(GAME_STATES.GAME_OVER);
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
        if (this.state !== GAME_STATES.PLAYING) return;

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
            const isLastLevel = this.currentLevelIndex >= LEVELS.length - 1;

            if (isLastLevel) {
                this.setState(GAME_STATES.VICTORY);
                this.ui.showOverlay(
                    "Victory!",
                    `You completed all ${LEVELS.length} levels with a score of ${this.score}!`,
                    "Play Again",
                    () => this.restartGame()
                );
            } else {
                this.setState(GAME_STATES.PAUSED);
                this.ui.showOverlay(
                    `${this.level.name} Complete!`,
                    "Ready for the next level?",
                    "Next Level",
                    () => this.loadLevel(this.currentLevelIndex + 1)
                );
            }
        }
    }

    selectNode(index) {
        if (!this.nodes.length) return;
        const len = this.nodes.length;
        this.selectedNodeIndex = ((index % len) + len) % len;
    }

    selectPrevNode() {
        this.selectNode(this.selectedNodeIndex - 1);
    }

    selectNextNode() {
        this.selectNode(this.selectedNodeIndex + 1);
    }

    toggleSelectedNode() {
        const node = this.nodes[this.selectedNodeIndex];
        if (node) node.toggle();
    }

    pulseSelectedNode() {
        const node = this.nodes[this.selectedNodeIndex];
        if (node) node.triggerPulse();
    }

    handleCanvasClick(canvasX, canvasY) {
        for (let i = 0; i < this.nodes.length; i++) {
            if (this.nodes[i].contains(canvasX, canvasY)) {
                this.selectNode(i);
                this.nodes[i].triggerPulse();
                return true;
            }
        }
        return false;
    }

    draw(dt = 0.016) {
        this.renderer.draw(
            this.level,
            this.player,
            this.coins,
            this.nodes,
            this.selectedNodeIndex,
            dt
        );
    }
}
