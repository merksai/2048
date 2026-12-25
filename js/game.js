function startGame() {
    tiles = [];
    score = 0;
    nextTileId = 1;
    gameOver = false;
    previousState = null;
    recordSaved = false;
    moveTargets = [];
    addRandomTile();
    addRandomTile();
}

function getGameState() {
    return {
        tiles: tiles.map(tile => ({ ...tile })),
        score: score,
        nextTileId: nextTileId
    };
}

function undoMove() {
    if (gameOver || !previousState) {
        return false;
    }

    tiles = previousState.tiles.map(tile => ({ ...tile }));
    score = previousState.score;
    nextTileId = previousState.nextTileId;
    previousState = null;
    moveTargets = [];
    gameOver = !hasMoves();
    return true;
}

function hasMoves() {
    if (tiles.length < fieldSize * fieldSize) {
        return true;
    }

    return tiles.some(tile => tiles.some(other =>
        tile.value === other.value &&
        Math.abs(tile.row - other.row) + Math.abs(tile.column - other.column) === 1
    ));
}

function addRandomTile() {
    const emptyCells = [];

    for (let row = 0; row < fieldSize; row++) {
        for (let column = 0; column < fieldSize; column++) {
            if (!tiles.some(tile => tile.row === row && tile.column === column)) {
                emptyCells.push({ row: row, column: column });
            }
        }
    }

    if (emptyCells.length === 0) {
        return;
    }

    const cell = emptyCells[Math.floor(Math.random() * emptyCells.length)];

    tiles.push({
        id: nextTileId++,
        value: Math.random() < 0.9 ? 2 : 4,
        row: cell.row,
        column: cell.column
    });
}

function moveTiles(direction) {
    moveTargets = [];
    if (gameOver || !["up", "right", "down", "left"].includes(direction)) {
        return false;
    }

    const vertical = direction === "up" || direction === "down";
    const reverse = direction === "right" || direction === "down";
    const nextTiles = [];
    const targets = [];
    let points = 0;

    for (let i = 0; i < fieldSize; i++) {
        const line = tiles.filter(tile => vertical ? tile.column === i : tile.row === i);
        line.sort((a, b) => vertical ? a.row - b.row : a.column - b.column);

        if (reverse) {
            line.reverse();
        }

        const result = [];

        for (const tile of line) {
            result.push({ ...tile, sources: [tile.id] });

            while (result.length > 1) {
                const last = result[result.length - 1];
                const previous = result[result.length - 2];

                if (last.value !== previous.value) {
                    break;
                }

                previous.value += last.value;
                previous.sources.push(...last.sources);
                points += previous.value;
                result.pop();
            }
        }

        for (let j = 0; j < result.length; j++) {
            const tile = result[j];
            const position = reverse ? fieldSize - 1 - j : j;

            if (vertical) {
                tile.row = position;
            } else {
                tile.column = position;
            }

            for (const id of tile.sources) {
                targets.push({ id: id, row: tile.row, column: tile.column });
            }

            nextTiles.push({
                id: tile.id,
                value: tile.value,
                row: tile.row,
                column: tile.column
            });
        }
    }

    const changed = points > 0 || nextTiles.some(tile => {
        const previous = tiles.find(previous => previous.id === tile.id);
        return tile.row !== previous.row || tile.column !== previous.column;
    });

    if (changed) {
        previousState = getGameState();
        moveTargets = targets;
        tiles = nextTiles;
        score += points;
        addRandomTile();
    }

    gameOver = !hasMoves();
    return changed;
}
