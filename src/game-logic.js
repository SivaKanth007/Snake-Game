const DEFAULT_CONFIG = Object.freeze({
  rows: 20,
  cols: 20,
  initialLength: 3,
  tickMs: 120,
});

export const DIRECTIONS = Object.freeze({
  UP: "UP",
  DOWN: "DOWN",
  LEFT: "LEFT",
  RIGHT: "RIGHT",
});

const DIRECTION_VECTORS = Object.freeze({
  [DIRECTIONS.UP]: { x: 0, y: -1 },
  [DIRECTIONS.DOWN]: { x: 0, y: 1 },
  [DIRECTIONS.LEFT]: { x: -1, y: 0 },
  [DIRECTIONS.RIGHT]: { x: 1, y: 0 },
});

export const KEY_TO_DIRECTION = Object.freeze({
  ArrowUp: DIRECTIONS.UP,
  ArrowDown: DIRECTIONS.DOWN,
  ArrowLeft: DIRECTIONS.LEFT,
  ArrowRight: DIRECTIONS.RIGHT,
  w: DIRECTIONS.UP,
  W: DIRECTIONS.UP,
  s: DIRECTIONS.DOWN,
  S: DIRECTIONS.DOWN,
  a: DIRECTIONS.LEFT,
  A: DIRECTIONS.LEFT,
  d: DIRECTIONS.RIGHT,
  D: DIRECTIONS.RIGHT,
});

function normalizeConfig(config = {}) {
  return {
    rows: Number.isInteger(config.rows) && config.rows > 0 ? config.rows : DEFAULT_CONFIG.rows,
    cols: Number.isInteger(config.cols) && config.cols > 0 ? config.cols : DEFAULT_CONFIG.cols,
    initialLength:
      Number.isInteger(config.initialLength) && config.initialLength > 0
        ? config.initialLength
        : DEFAULT_CONFIG.initialLength,
    tickMs: Number.isInteger(config.tickMs) && config.tickMs > 0 ? config.tickMs : DEFAULT_CONFIG.tickMs,
  };
}

function clampIndex(value, length) {
  if (length <= 1) {
    return 0;
  }

  const safeValue = Number.isFinite(value) ? value : 0;
  if (safeValue >= 1) {
    return length - 1;
  }
  if (safeValue <= 0) {
    return 0;
  }

  return Math.floor(safeValue * length);
}

function toCellKey(point) {
  return `${point.x},${point.y}`;
}

function pointsEqual(a, b) {
  return a.x === b.x && a.y === b.y;
}

function createStartingSnake(rows, cols, requestedLength) {
  const totalCells = rows * cols;
  const length = Math.min(requestedLength, totalCells);
  const center = { x: Math.floor(cols / 2), y: Math.floor(rows / 2) };
  const horizontalSnake = [];

  for (let index = 0; index < length; index += 1) {
    const x = center.x - index;
    if (x < 0 || x >= cols) {
      horizontalSnake.length = 0;
      break;
    }
    horizontalSnake.push({ x, y: center.y });
  }

  if (horizontalSnake.length === length) {
    return horizontalSnake;
  }

  const fallbackSnake = [];
  for (let y = 0; y < rows && fallbackSnake.length < length; y += 1) {
    for (let x = 0; x < cols && fallbackSnake.length < length; x += 1) {
      fallbackSnake.push({ x, y });
    }
  }

  return fallbackSnake;
}

function isInsideGrid(point, rows, cols) {
  return point.x >= 0 && point.x < cols && point.y >= 0 && point.y < rows;
}

function nextPoint(head, direction) {
  const vector = DIRECTION_VECTORS[direction];
  return {
    x: head.x + vector.x,
    y: head.y + vector.y,
  };
}

function isOppositeDirection(a, b) {
  return (
    (a === DIRECTIONS.UP && b === DIRECTIONS.DOWN) ||
    (a === DIRECTIONS.DOWN && b === DIRECTIONS.UP) ||
    (a === DIRECTIONS.LEFT && b === DIRECTIONS.RIGHT) ||
    (a === DIRECTIONS.RIGHT && b === DIRECTIONS.LEFT)
  );
}

export function spawnFood(snake, rows, cols, rng = Math.random) {
  const occupied = new Set(snake.map(toCellKey));
  const emptyCells = [];

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const candidate = { x, y };
      if (!occupied.has(toCellKey(candidate))) {
        emptyCells.push(candidate);
      }
    }
  }

  if (emptyCells.length === 0) {
    return null;
  }

  const pick = clampIndex(rng(), emptyCells.length);
  return emptyCells[pick];
}

export function createInitialState(config = {}, rng = Math.random) {
  const normalized = normalizeConfig(config);
  const snake = createStartingSnake(normalized.rows, normalized.cols, normalized.initialLength);
  const food = spawnFood(snake, normalized.rows, normalized.cols, rng);

  return {
    rows: normalized.rows,
    cols: normalized.cols,
    tickMs: normalized.tickMs,
    snake,
    direction: DIRECTIONS.RIGHT,
    queuedDirection: DIRECTIONS.RIGHT,
    food,
    score: 0,
    isPaused: false,
    isGameOver: food === null,
  };
}

export function queueDirection(state, nextDirection) {
  if (!DIRECTION_VECTORS[nextDirection]) {
    return state;
  }

  if (isOppositeDirection(state.direction, nextDirection)) {
    return state;
  }

  return {
    ...state,
    queuedDirection: nextDirection,
  };
}

export function step(state, rng = Math.random) {
  if (state.isGameOver || state.isPaused) {
    return state;
  }

  const direction = state.queuedDirection;
  const head = state.snake[0];
  const candidateHead = nextPoint(head, direction);

  if (!isInsideGrid(candidateHead, state.rows, state.cols)) {
    return {
      ...state,
      direction,
      queuedDirection: direction,
      isGameOver: true,
    };
  }

  const ateFood = state.food !== null && pointsEqual(candidateHead, state.food);
  const bodyToCheck = ateFood ? state.snake : state.snake.slice(0, -1);
  const bodyCollision = bodyToCheck.some((segment) => pointsEqual(segment, candidateHead));

  if (bodyCollision) {
    return {
      ...state,
      direction,
      queuedDirection: direction,
      isGameOver: true,
    };
  }

  const snake = ateFood
    ? [candidateHead, ...state.snake]
    : [candidateHead, ...state.snake.slice(0, -1)];

  let food = state.food;
  let score = state.score;
  let isGameOver = false;

  if (ateFood) {
    score += 1;
    food = spawnFood(snake, state.rows, state.cols, rng);
    if (food === null) {
      isGameOver = true;
    }
  }

  return {
    ...state,
    snake,
    direction,
    queuedDirection: direction,
    food,
    score,
    isGameOver,
  };
}

export function restart(config = {}, rng = Math.random) {
  return createInitialState(config, rng);
}