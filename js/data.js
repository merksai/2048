const fieldSize = 4;
const moveDuration = 150;

const tileColors = {
    2: "#eee4da",
    4: "#ede0c8",
    8: "#f2b179",
    16: "#f59563",
    32: "#f67c5f",
    64: "#f65e3b",
    128: "#edcf72",
    256: "#edcc61",
    512: "#edc850",
    1024: "#edc53f",
    2048: "#edc22e"
};

const keyDirections = {
    ArrowUp: "up",
    ArrowRight: "right",
    ArrowDown: "down",
    ArrowLeft: "left"
};

let tiles = [];
let score = 0;
let nextTileId = 1;
let gameOver = false;
let previousState = null;
let records = [];
let recordSaved = false;
let moveTargets = [];
