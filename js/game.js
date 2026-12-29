import { LEVELS } from "./levels.js";
import { Player } from "./player.js";
import { Renderer } from "./renderer.js";
import { CobaltSolenoid } from "./solenoid.js";
import { PinLock } from "./pinlock.js";
import { SoundEngine } from "./audio.js";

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
        this.pulseFrequency = 1.5; // Hz
        this.beatTime = 0;
        this.levelTime = 0;
        this.timingFeedback = { text: "", color: "#38bdf8", timer: 0 };
        this.disturbanceTimer = 0;
        this.nextDisturbanceIn = 9;
        this.empTimer = 0;
        this.nextEmpIn = 14;
        this.state = GAME_STATES.MENU;

        this.player = new Player(0, 0);
        this.coins = [];
        this.nodes = [];
        this.selectedNodeIndex = 0;
        this.targetSequence = ["N1", "N2", "N3"];
        this.sequenceIndex = 0;
        this.pinLock = new PinLock(20, 120, 3);
        this.sound = new SoundEngine();
        this.level = null;

        this.loadLevel(0, GAME_STATES.MENU);
        this.showMenu();
    }

    setState(newState) {
        this.state = newState;
        this.updateHud();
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

    showInstructions() {
        const wasPlaying = this.state === GAME_STATES.PLAYING;
        this.setState(GAME_STATES.PAUSED);
        this.ui.showOverlay(
            "How to Play",
            "Move with Arrow Keys & jump with Up/W. Select solenoid nodes with A/D or click, and press Space on the beat to unlock pins and sync nodes. Reach the cyan portal to complete each level!",
            wasPlaying ? "Resume" : "Back to Menu",
            () => (wasPlaying ? this.resumeGame() : this.showMenu())
        );
    }

    startGame() {
        this.sound.ensureContext();
        this.sound.startMusic();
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
        this.targetSequence = this.level.sequence || ["N1", "N2", "N3"];
        this.sequenceIndex = 0;
        this.pinLock.reset();
        this.disturbanceTimer = 0;
        this.nextDisturbanceIn = 9;
        this.empTimer = 0;
        this.nextEmpIn = 14;
        this.levelTime = 0;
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
        if (this.ui.freqDisplay) {
            this.ui.freqDisplay.textContent = `${this.pulseFrequency.toFixed(1)} Hz`;
        }
        if (this.ui.timerDisplay) {
            const mins = String(Math.floor(this.levelTime / 60)).padStart(2, "0");
            const secs = String(Math.floor(this.levelTime % 60)).padStart(2, "0");
            this.ui.timerDisplay.textContent = `${mins}:${secs}`;
        }
        if (this.ui.statusDisplay) {
            this.ui.statusDisplay.textContent = this.state;
        }
    }

    adjustFrequency(delta) {
        this.pulseFrequency = Math.max(0.5, Math.min(3.5, Math.round((this.pulseFrequency + delta) * 10) / 10));
        this.updateHud();
    }

    handlePlayerHit() {
        this.sound.playHit();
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
        this.beatTime += dt;
        if (this.timingFeedback.timer > 0) {
            this.timingFeedback.timer = Math.max(0, this.timingFeedback.timer - dt);
        }
        if (this.state !== GAME_STATES.PLAYING) return;
        this.levelTime += dt;
        this.updateHud();

        // EMP event cycle (advanced levels 3 & 4)
        if (this.empTimer > 0) {
            this.empTimer = Math.max(0, this.empTimer - dt);
        } else if (this.currentLevelIndex >= 2) {
            this.nextEmpIn -= dt;
            if (this.nextEmpIn <= 0) {
                this.empTimer = 1.2;
                this.nextEmpIn = 14;
                this.nodes.forEach((n) => n.deactivate());
                if (this.sequenceIndex < this.targetSequence.length) {
                    this.sequenceIndex = 0;
                }
                this.timingFeedback = { text: "EMP SURGE! NODES OFFLINE", color: "#38bdf8", timer: 1.4 };
                this.sound.playEmp();
            }
        }
        if (this.disturbanceTimer > 0) {
            this.disturbanceTimer = Math.max(0, this.disturbanceTimer - dt);
        } else {
            this.nextDisturbanceIn -= dt;
            if (this.nextDisturbanceIn <= 0) {
                this.disturbanceTimer = 3.0;
                this.nextDisturbanceIn = 10;
            }
        }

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
                this.sound.playCoin();
                this.updateHud();
            }
        }

        // Check goal reached
        if (this.player.intersects(this.level.goal)) {
            this.sound.playWin();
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
                    `Score: ${this.score} — Ready for Level ${this.currentLevelIndex + 2}?`,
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

    syncAllNodes() {
        if (!this.nodes.length) return;
        let anyFired = false;
        for (const node of this.nodes) {
            if (node.triggerPulse()) anyFired = true;
        }
        if (!anyFired) return;

        const beatPhase = (this.beatTime * this.pulseFrequency) % 1;
        const dist = Math.min(beatPhase, 1 - beatPhase);
        if (dist <= 0.25) {
            this.score += 75;
            this.timingFeedback = { text: "ALL NODES SYNCED! +75", color: "#38bdf8", timer: 1.0 };
            this.pinLock.registerTimedPulse(true);
        } else {
            this.timingFeedback = { text: "SYNC DESYNCED", color: "#f87171", timer: 0.8 };
            this.pinLock.registerTimedPulse(false);
        }
        this.updateHud();
    }

    pulseSelectedNode() {
        const node = this.nodes[this.selectedNodeIndex];
        if (!node) return;
        const fired = node.triggerPulse();
        if (!fired) return;

        // Evaluate rhythmic timing against beatPhase (0..1, target is near 0 or 1)
        const beatPhase = (this.beatTime * this.pulseFrequency) % 1;
        const dist = Math.min(beatPhase, 1 - beatPhase);

        const isOnBeat = dist <= 0.30;
        const expectedId = this.targetSequence[this.sequenceIndex];
        const matchesSequence = isOnBeat && node.id === expectedId;

        this.sound.playPulse(isOnBeat);
        if (dist <= 0.15) {
            this.score += 50;
            this.timingFeedback = { text: "PERFECT! +50", color: "#fde047", timer: 0.9 };
            this.pinLock.registerTimedPulse(true);
        } else if (dist <= 0.30) {
            this.score += 20;
            this.timingFeedback = { text: "GOOD! +20", color: "#22c55e", timer: 0.9 };
            this.pinLock.registerTimedPulse(true);
        } else {
            this.timingFeedback = { text: "OFF BEAT", color: "#f87171", timer: 0.7 };
            this.pinLock.registerTimedPulse(false);
        }

        if (matchesSequence) {
            this.sequenceIndex += 1;
            if (this.sequenceIndex >= this.targetSequence.length) {
                this.score += 150;
                this.timingFeedback = { text: "SYNC COMPLETE! +150", color: "#38bdf8", timer: 1.2 };
            }
        } else if (!isOnBeat || node.id !== expectedId) {
            if (this.sequenceIndex < this.targetSequence.length) {
                this.sequenceIndex = 0;
            }
        }
        this.updateHud();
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
        const beatPhase = (this.beatTime * this.pulseFrequency) % 1;
        this.renderer.draw(
            this.level,
            this.player,
            this.coins,
            this.nodes,
            this.selectedNodeIndex,
            dt,
            beatPhase,
            this.timingFeedback,
            this.pinLock,
            this.targetSequence,
            this.sequenceIndex,
            this.disturbanceTimer > 0,
            this.empTimer
        );
    }
}
