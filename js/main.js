import { Game } from "./game.js";

const canvas = document.getElementById("gameCanvas");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayMessage = document.getElementById("overlay-message");
const overlayBtn = document.getElementById("overlay-btn");

let overlayAction = null;

const ui = {
    levelDisplay: document.getElementById("level-display"),
    scoreDisplay: document.getElementById("score-display"),
    livesDisplay: document.getElementById("lives-display"),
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
const restartBtn = document.getElementById("restart-btn");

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

restartBtn.addEventListener("click", () => {
    game.restartLevel();
});

window.addEventListener("keydown", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") input.right = true;
    if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
        input.jump = true;
        e.preventDefault();
    }
    if (e.code === "KeyR") {
        game.restartLevel();
    }
});

window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") input.right = false;
    if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") input.jump = false;
});

function loop() {
    game.update(input);
    game.draw();
    requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
