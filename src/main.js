import {
  KEY_TO_DIRECTION,
  createInitialState,
  queueDirection,
  restart,
  step,
} from "./game-logic.js";

const CONFIG = {
  rows: 20,
  cols: 20,
  initialLength: 3,
  tickMs: 120,
};

const board = document.querySelector("#board");
const scoreValue = document.querySelector("#score-value");
const statusValue = document.querySelector("#status-value");
const restartButton = document.querySelector("#restart-button");
const pauseButton = document.querySelector("#pause-button");
const directionButtons = Array.from(document.querySelectorAll("[data-direction]"));

let state = createInitialState(CONFIG);
const cells = [];

function toCellKey(point) {
  return `${point.x},${point.y}`;
}

function setupBoard() {
  board.style.gridTemplateColumns = `repeat(${state.cols}, 1fr)`;
  board.style.gridTemplateRows = `repeat(${state.rows}, 1fr)`;

  const fragment = document.createDocumentFragment();
  for (let y = 0; y < state.rows; y += 1) {
    for (let x = 0; x < state.cols; x += 1) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cells.push(cell);
      fragment.append(cell);
    }
  }

  board.append(fragment);
}

function getStatusText() {
  if (state.isGameOver) {
    return state.food === null ? "You win" : "Game over";
  }

  if (state.isPaused) {
    return "Paused";
  }

  return "Running";
}

function render() {
  const snakeKeys = new Set(state.snake.map(toCellKey));
  const foodKey = state.food ? toCellKey(state.food) : null;

  for (let y = 0; y < state.rows; y += 1) {
    for (let x = 0; x < state.cols; x += 1) {
      const index = y * state.cols + x;
      const cell = cells[index];
      const key = `${x},${y}`;

      cell.classList.toggle("cell--snake", snakeKeys.has(key));
      cell.classList.toggle("cell--food", foodKey === key);
    }
  }

  scoreValue.textContent = String(state.score);
  statusValue.textContent = getStatusText();
}

function queueDirectionFromInput(direction) {
  state = queueDirection(state, direction);
  render();
}

function togglePause() {
  if (state.isGameOver) {
    return;
  }

  state = {
    ...state,
    isPaused: !state.isPaused,
  };
  render();
}

function restartGame() {
  state = restart(CONFIG);
  render();
}

function handleKeydown(event) {
  const direction = KEY_TO_DIRECTION[event.key];
  if (direction) {
    event.preventDefault();
    queueDirectionFromInput(direction);
    return;
  }

  if (event.key === " " || event.code === "Space") {
    event.preventDefault();
    togglePause();
    return;
  }

  if (event.key === "r" || event.key === "R") {
    event.preventDefault();
    restartGame();
  }
}

function wireEvents() {
  document.addEventListener("keydown", handleKeydown);

  restartButton.addEventListener("click", restartGame);
  pauseButton.addEventListener("click", togglePause);

  directionButtons.forEach((button) => {
    const direction = button.dataset.direction;
    button.addEventListener("click", () => queueDirectionFromInput(direction));
  });
}

function startLoop() {
  setInterval(() => {
    state = step(state);
    render();
  }, state.tickMs);
}

setupBoard();
wireEvents();
render();
startLoop();