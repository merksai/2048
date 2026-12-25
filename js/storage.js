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
            previousState: previousState,
            records: records,
            recordSaved: recordSaved
        }));
        return true;
    } catch {
        return false;
    }
}

function loadGame() {
    try {
        const saved = JSON.parse(localStorage.getItem("2048-game"));
        records = normalizeRecords(saved ? saved.records : []);

        if (!isValidState(saved)) {
            return false;
        }

        tiles = saved.tiles;
        score = saved.score;
        nextTileId = saved.nextTileId;
        previousState = isValidState(saved.previousState) ? saved.previousState : null;
        gameOver = !hasMoves();
        recordSaved = gameOver && saved.recordSaved === true;
        return true;
    } catch {
        return false;
    }
}

function normalizeRecords(items) {
    if (!Array.isArray(items)) {
        return [];
    }

    return items.filter(record =>
        record &&
        typeof record.name === "string" && record.name.trim() !== "" && record.name.length <= 30 &&
        Number.isSafeInteger(record.score) && record.score >= 0 &&
        typeof record.date === "string" && !Number.isNaN(Date.parse(record.date))
    ).sort((a, b) => b.score - a.score).slice(0, 10);
}

function saveRecord(name) {
    name = name.trim();

    if (!gameOver || recordSaved || !name || name.length > 30) {
        return false;
    }

    const oldRecords = records;
    records = normalizeRecords([...records, {
        name: name,
        score: score,
        date: new Date().toISOString()
    }]);
    recordSaved = true;

    if (saveGame()) {
        return true;
    }

    records = oldRecords;
    recordSaved = false;
    return false;
}
