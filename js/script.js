const app = document.createElement("main");
app.className = "game";

const header = document.createElement("header");
header.className = "game-header";

const title = document.createElement("h1");
title.textContent = "2048";

const scoreBox = document.createElement("div");
scoreBox.className = "score";

const scoreLabel = document.createElement("span");
scoreLabel.textContent = "Счет";

const scoreValue = document.createElement("strong");
scoreValue.textContent = score;
scoreValue.setAttribute("aria-live", "polite");
scoreBox.append(scoreLabel, scoreValue);
header.append(title, scoreBox);

const controls = document.createElement("div");
controls.className = "controls";

const newGameButton = document.createElement("button");
newGameButton.type = "button";
newGameButton.textContent = "Начать заново";

const undoButton = document.createElement("button");
undoButton.type = "button";
undoButton.textContent = "Отмена хода";
undoButton.disabled = true;

const recordsButton = document.createElement("button");
recordsButton.type = "button";
recordsButton.textContent = "Рекорды";
recordsButton.disabled = true;

controls.append(newGameButton, undoButton, recordsButton);

const board = document.createElement("div");
board.className = "board";
board.setAttribute("role", "group");
board.setAttribute("aria-label", "Игровое поле 4 на 4");

for (let i = 0; i < fieldSize * fieldSize; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.setAttribute("aria-hidden", "true");
    board.append(cell);
}

const tileLayer = document.createElement("div");
tileLayer.className = "tiles";
board.append(tileLayer);

const gameOverPanel = document.createElement("div");
gameOverPanel.className = "game-over";
gameOverPanel.hidden = true;
gameOverPanel.setAttribute("role", "status");

const gameOverTitle = document.createElement("h2");
gameOverTitle.textContent = "Игра окончена";

const gameOverText = document.createElement("p");
gameOverText.textContent = "Ходов больше нет.";

const restartButton = document.createElement("button");
restartButton.type = "button";
restartButton.textContent = "Начать заново";

gameOverPanel.append(gameOverTitle, gameOverText, restartButton);
board.append(gameOverPanel);

function renderTiles() {
    tileLayer.replaceChildren();

    for (const tile of tiles) {
        const element = document.createElement("div");
        element.className = "tile";
        element.textContent = tile.value;
        element.style.setProperty("--row", tile.row);
        element.style.setProperty("--column", tile.column);
        element.style.backgroundColor = tileColors[tile.value] || "hsl(" + Math.log2(tile.value) * 25 + ", 45%, 40%)";
        element.style.color = tile.value > 4 ? "#f9f6f2" : "#776e65";

        if (tile.value >= 1024) {
            element.classList.add("tile-small");
        }

        tileLayer.append(element);
    }

    scoreValue.textContent = score;
    gameOverPanel.hidden = !gameOver;
    undoButton.disabled = gameOver || !previousState;

    if (gameOver) {
        swipeStart = null;
        restartButton.focus();
    }
}

function restartGame() {
    swipeStart = null;
    startGame();
    saveGame();
    renderTiles();
    newGameButton.focus();
}

newGameButton.addEventListener("click", restartGame);
restartButton.addEventListener("click", restartGame);

undoButton.addEventListener("click", () => {
    if (undoMove()) {
        swipeStart = null;
        saveGame();
        renderTiles();
        newGameButton.focus();
    }
});

function handleMove(direction) {
    if (gameOver) {
        return;
    }

    if (moveTiles(direction) || gameOver) {
        saveGame();
        renderTiles();
    }
}

document.addEventListener("keydown", event => {
    const direction = keyDirections[event.key];

    if (!direction || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
    }

    if (event.target.matches("input, textarea, select") || event.target.isContentEditable) {
        return;
    }

    event.preventDefault();

    if (!event.repeat) {
        handleMove(direction);
    }
});

let swipeStart = null;

board.addEventListener("pointerdown", event => {
    if (gameOver || !event.isPrimary || event.button !== 0) {
        return;
    }

    swipeStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    board.setPointerCapture(event.pointerId);
});

board.addEventListener("pointerup", event => {
    if (!swipeStart || event.pointerId !== swipeStart.id) {
        return;
    }

    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = null;

    if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) {
        return;
    }

    if (Math.abs(dx) > Math.abs(dy)) {
        handleMove(dx > 0 ? "right" : "left");
    } else {
        handleMove(dy > 0 ? "down" : "up");
    }
});

board.addEventListener("pointercancel", () => {
    swipeStart = null;
});

board.addEventListener("lostpointercapture", () => {
    swipeStart = null;
});

const instructions = document.createElement("p");
instructions.className = "instructions";
instructions.textContent = "Соединяйте одинаковые плитки. Управление - стрелки на клавиатуре или свайпы по полю.";

app.append(header, controls, board, instructions);
document.body.append(app);

if (!loadGame()) {
    startGame();
    saveGame();
}

renderTiles();
