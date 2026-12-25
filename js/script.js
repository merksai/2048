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

controls.append(newGameButton, undoButton, recordsButton);

const board = document.createElement("div");
board.className = "board";
board.style.setProperty("--move-duration", moveDuration + "ms");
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

const recordForm = document.createElement("form");
recordForm.className = "record-form";

const nameLabel = document.createElement("label");
nameLabel.textContent = "Имя";

const nameInput = document.createElement("input");
nameInput.type = "text";
nameInput.name = "name";
nameInput.placeholder = "Ваше имя";
nameInput.autocomplete = "nickname";
nameInput.required = true;
nameInput.maxLength = 30;
nameLabel.append(nameInput);

const saveRecordButton = document.createElement("button");
saveRecordButton.type = "submit";
saveRecordButton.textContent = "Сохранить результат";

recordForm.append(nameLabel, saveRecordButton, restartButton);
gameOverPanel.append(gameOverTitle, gameOverText, recordForm);
board.append(gameOverPanel);

const recordsDialog = document.createElement("dialog");
recordsDialog.className = "records-dialog";
recordsDialog.setAttribute("aria-labelledby", "records-title");

const recordsHeader = document.createElement("div");
recordsHeader.className = "records-header";

const recordsTitle = document.createElement("h2");
recordsTitle.id = "records-title";
recordsTitle.textContent = "Рекорды";

const closeRecordsButton = document.createElement("button");
closeRecordsButton.type = "button";
closeRecordsButton.textContent = "Закрыть";
recordsHeader.append(recordsTitle, closeRecordsButton);

const emptyRecords = document.createElement("p");
emptyRecords.textContent = "Рекордов пока нет.";

const recordsTable = document.createElement("table");
const caption = document.createElement("caption");
caption.textContent = "10 лучших результатов";

const tableHead = document.createElement("thead");
const headingRow = document.createElement("tr");

for (const label of ["Имя", "Очки", "Дата"]) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = label;
    headingRow.append(cell);
}

tableHead.append(headingRow);
const recordsBody = document.createElement("tbody");
recordsTable.append(caption, tableHead, recordsBody);
recordsDialog.append(recordsHeader, emptyRecords, recordsTable);

function renderRecords() {
    recordsBody.replaceChildren();
    emptyRecords.hidden = records.length > 0;
    recordsTable.hidden = records.length === 0;

    for (const record of records) {
        const row = document.createElement("tr");

        for (const value of [record.name, record.score, new Date(record.date).toLocaleDateString("ru-RU")]) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.append(cell);
        }

        recordsBody.append(row);
    }
}

function renderTiles(previousTiles = null) {
    tileLayer.replaceChildren();

    for (const tile of tiles) {
        const element = document.createElement("div");
        element.className = "tile";
        element.dataset.id = tile.id;
        element.style.setProperty("--row", tile.row);
        element.style.setProperty("--column", tile.column);
        const value = document.createElement("div");
        value.className = "tile-value";
        value.textContent = tile.value;
        value.style.backgroundColor = tileColors[tile.value] || "hsl(" + Math.log2(tile.value) * 25 + ", 45%, 40%)";
        value.style.color = tile.value > 4 ? "#f9f6f2" : "#776e65";
        element.append(value);

        if (previousTiles) {
            const previous = previousTiles.find(previous => previous.id === tile.id);

            if (!previous) {
                element.classList.add("tile-new");
            } else if (previous.value !== tile.value) {
                element.classList.add("tile-merged");
            }
        }

        if (tile.value >= 1024) {
            element.classList.add("tile-small");
        }

        tileLayer.append(element);
    }

    scoreValue.textContent = score;
    gameOverPanel.hidden = !gameOver;
    undoButton.disabled = gameOver || !previousState;
    nameLabel.hidden = recordSaved;
    nameInput.disabled = recordSaved;
    saveRecordButton.hidden = recordSaved;
    recordForm.classList.toggle("saved", recordSaved);
    gameOverText.textContent = recordSaved ? "Ваш рекорд сохранен" : "Ходов больше нет.";

    if (gameOver) {
        swipeStart = null;

        if (recordSaved) {
            restartButton.focus();
        } else {
            nameInput.focus();
        }
    }
}

let animationTimer = null;

function stopMoveAnimation() {
    clearTimeout(animationTimer);
    animationTimer = null;
}

function animateMove(previousTiles) {
    swipeStart = null;
    const gap = parseFloat(getComputedStyle(board).gap);
    const step = (board.getBoundingClientRect().width - gap) / fieldSize;

    for (const target of moveTargets) {
        const element = tileLayer.querySelector('[data-id="' + target.id + '"]');
        const previous = previousTiles.find(tile => tile.id === target.id);
        const dx = (target.column - previous.column) * step;
        const dy = (target.row - previous.row) * step;
        element.style.transform = "translate(" + dx + "px, " + dy + "px)";
    }

    undoButton.disabled = gameOver || !previousState;
    animationTimer = setTimeout(() => {
        animationTimer = null;
        renderTiles(previousTiles);
    }, moveDuration);
}

function restartGame() {
    stopMoveAnimation();
    swipeStart = null;
    recordForm.reset();
    nameInput.setCustomValidity("");
    startGame();
    saveGame();
    renderTiles([]);
    newGameButton.focus();
}

newGameButton.addEventListener("click", restartGame);
restartButton.addEventListener("click", restartGame);

undoButton.addEventListener("click", () => {
    if (undoMove()) {
        stopMoveAnimation();
        swipeStart = null;
        saveGame();
        renderTiles();
        newGameButton.focus();
    }
});

recordForm.addEventListener("submit", event => {
    event.preventDefault();

    if (!gameOver || recordSaved) {
        return;
    }

    if (!nameInput.value.trim()) {
        nameInput.setCustomValidity("Введите имя.");
        nameInput.reportValidity();
        return;
    }

    if (saveRecord(nameInput.value)) {
        recordForm.reset();
        renderTiles();
    } else {
        gameOverText.textContent = "Не удалось сохранить результат.";
    }
});

nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));

recordsButton.addEventListener("click", () => {
    stopMoveAnimation();
    renderTiles();
    swipeStart = null;
    renderRecords();
    recordsDialog.showModal();
});

closeRecordsButton.addEventListener("click", () => recordsDialog.close());
recordsDialog.addEventListener("close", () => {
    swipeStart = null;
});

function handleMove(direction) {
    if (gameOver || recordsDialog.open || animationTimer !== null) {
        return;
    }

    const previousTiles = getGameState().tiles;

    if (moveTiles(direction)) {
        saveGame();
        animateMove(previousTiles);
    } else if (gameOver) {
        saveGame();
        renderTiles();
    }
}

document.addEventListener("keydown", event => {
    const direction = keyDirections[event.key];

    if (!direction || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
    }

    if (recordsDialog.open || event.target.matches("input, textarea, select") || event.target.isContentEditable) {
        return;
    }

    event.preventDefault();

    if (!event.repeat) {
        handleMove(direction);
    }
});

let swipeStart = null;

board.addEventListener("pointerdown", event => {
    if (gameOver || recordsDialog.open || animationTimer !== null || !event.isPrimary || event.button !== 0) {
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

app.append(header, controls, board, instructions, recordsDialog);
document.body.append(app);

if (!loadGame()) {
    startGame();
    saveGame();
}

renderTiles();
