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
newGameButton.disabled = true;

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
}

const instructions = document.createElement("p");
instructions.className = "instructions";
instructions.textContent = "Соединяйте одинаковые плитки. Управление - стрелки на клавиатуре или свайпы по полю.";

app.append(header, controls, board, instructions);
document.body.append(app);
addRandomTile();
addRandomTile();
renderTiles();
