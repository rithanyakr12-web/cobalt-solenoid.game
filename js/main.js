import { Game } from "./game.js";

const canvas = document.getElementById("gameCanvas");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayMessage = document.getElementById("overlay-message");
const overlayBtn = document.getElementById("overlay-btn");

let overlayAction = null;

const ui = {
    levelDisplay: document.getElementById("level-display"),
    timerDisplay: document.getElementById("timer-display"),
    statusDisplay: document.getElementById("status-display"),
    scoreDisplay: document.getElementById("score-display"),
    livesDisplay: document.getElementById("lives-display"),
    freqDisplay: document.getElementById("freq-display"),
    showOverlay(title, message, buttonText, onAction) {
        overlayTitle.textContent = title;
        overlayMessage.textContent = message;
        overlayBtn.textContent = buttonText;
        overlayAction = onAction;
        overlay.classList.remove("hidden");
    },
    hideOverlay() {
        overlay.classList.add("hidden");
        overlayAction = null;
    }
};

overlayBtn.addEventListener("click", () => {
    if (overlayAction) overlayAction();
});

const input = {
    left: false,
    right: false,
    jump: false
};

const game = new Game(canvas, ui);

const levelButtons = document.querySelectorAll("[data-level]");
const prevLevelBtn = document.getElementById("prev-level-btn");
const nextLevelBtn = document.getElementById("next-level-btn");
const syncAllBtn = document.getElementById("sync-all-btn");
const soundBtn = document.getElementById("sound-btn");
const helpBtn = document.getElementById("help-btn");
const pauseBtn = document.getElementById("pause-btn");
const restartBtn = document.getElementById("restart-btn");
const freqDownBtn = document.getElementById("freq-down");
const freqUpBtn = document.getElementById("freq-up");

function setActiveLevelButton(index) {
    levelButtons.forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.level) === index);
    });
}

levelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        const levelIndex = Number(btn.dataset.level);
        game.loadLevel(levelIndex);
        setActiveLevelButton(levelIndex);
    });
});

prevLevelBtn.addEventListener("click", () => {
    const prevIndex = (game.currentLevelIndex - 1 + levelButtons.length) % levelButtons.length;
    game.loadLevel(prevIndex);
    setActiveLevelButton(prevIndex);
});

nextLevelBtn.addEventListener("click", () => {
    const nextIndex = (game.currentLevelIndex + 1) % levelButtons.length;
    game.loadLevel(nextIndex);
    setActiveLevelButton(nextIndex);
});

syncAllBtn.addEventListener("click", () => {
    game.syncAllNodes();
});

soundBtn.addEventListener("click", () => {
    const muted = game.sound.toggleMute();
    soundBtn.textContent = muted ? "Sound: OFF" : "Sound: ON";
});

helpBtn.addEventListener("click", () => {
    game.showInstructions();
});

pauseBtn.addEventListener("click", () => {
    game.togglePause();
});

restartBtn.addEventListener("click", () => {
    game.restartLevel();
});

freqDownBtn.addEventListener("click", () => {
    game.adjustFrequency(-0.2);
});

freqUpBtn.addEventListener("click", () => {
    game.adjustFrequency(0.2);
});

window.addEventListener("keydown", (e) => {
    if (e.code === "KeyA") {
        game.selectPrevNode();
    }
    if (e.code === "KeyD") {
        game.selectNextNode();
    }
    if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") input.right = true;
    if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
        input.jump = true;
        e.preventDefault();
    }
    if (e.code === "Space") {
        game.pulseSelectedNode();
    }
    if (e.code === "KeyS") {
        game.syncAllNodes();
    }
    if (e.code === "KeyE") {
        game.toggleSelectedNode();
    }
    if (e.code === "KeyR") {
        game.restartLevel();
    }
    if (e.code === "KeyP" || e.code === "Escape") {
        game.togglePause();
    }
});

canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const canvasX = (e.clientX - rect.left) * scaleX;
    const canvasY = (e.clientY - rect.top) * scaleY;
    game.handleCanvasClick(canvasX, canvasY);
});

window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") input.right = false;
    if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") input.jump = false;
});

let lastTime = 0;

function loop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    game.update(input, dt);
    game.draw(dt);
    requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
