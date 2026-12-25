function isValidState(state) {
    if (!state || !Array.isArray(state.tiles) ||
        state.tiles.length === 0 || state.tiles.length > fieldSize * fieldSize ||
        !Number.isSafeInteger(state.score) || state.score < 0 ||
        !Number.isSafeInteger(state.nextTileId)) {
        return false;
    }

    return state.tiles.every(tile =>
        tile &&
        Number.isSafeInteger(tile.id) && tile.id > 0 && tile.id < state.nextTileId &&
        Number.isInteger(tile.row) && tile.row >= 0 && tile.row < fieldSize &&
        Number.isInteger(tile.column) && tile.column >= 0 && tile.column < fieldSize &&
        Number.isSafeInteger(tile.value) && tile.value >= 2 && Number.isInteger(Math.log2(tile.value))
    ) &&
        new Set(state.tiles.map(tile => tile.id)).size === state.tiles.length &&
        new Set(state.tiles.map(tile => tile.row + "," + tile.column)).size === state.tiles.length;
}

function saveGame() {
    try {
        localStorage.setItem("2048-game", JSON.stringify({
            ...getGameState(),
            previousState: previousState
        }));
    } catch {
        return;
    }
}

function loadGame() {
    try {
        const saved = JSON.parse(localStorage.getItem("2048-game"));

        if (!isValidState(saved)) {
            return false;
        }

        tiles = saved.tiles;
        score = saved.score;
        nextTileId = saved.nextTileId;
        previousState = isValidState(saved.previousState) ? saved.previousState : null;
        gameOver = !hasMoves();
        return true;
    } catch {
        return false;
    }
}
