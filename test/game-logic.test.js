import test from "node:test";
import assert from "node:assert/strict";

import {
  DIRECTIONS,
  createInitialState,
  queueDirection,
  spawnFood,
  step,
} from "../src/game-logic.js";

function notOnSnake(food, snake) {
  return !snake.some((segment) => segment.x === food.x && segment.y === food.y);
}

test("createInitialState returns valid default state", () => {
  const state = createInitialState({}, () => 0);

  assert.equal(state.score, 0);
  assert.equal(state.isGameOver, false);
  assert.equal(state.snake.length, 3);
  assert.equal(state.direction, DIRECTIONS.RIGHT);
  assert.ok(state.food);
  assert.equal(notOnSnake(state.food, state.snake), true);
});

test("queueDirection rejects immediate reverse", () => {
  const state = createInitialState({}, () => 0);
  const next = queueDirection(state, DIRECTIONS.LEFT);

  assert.equal(next.queuedDirection, DIRECTIONS.RIGHT);
});

test("step moves snake forward when no food is eaten", () => {
  const initial = {
    rows: 6,
    cols: 6,
    tickMs: 120,
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
    ],
    direction: DIRECTIONS.RIGHT,
    queuedDirection: DIRECTIONS.RIGHT,
    food: { x: 0, y: 0 },
    score: 0,
    isPaused: false,
    isGameOver: false,
  };

  const next = step(initial, () => 0);

  assert.deepEqual(next.snake, [
    { x: 4, y: 3 },
    { x: 3, y: 3 },
    { x: 2, y: 3 },
  ]);
  assert.equal(next.score, 0);
  assert.equal(next.isGameOver, false);
});

test("step grows snake and increments score when food is eaten", () => {
  const initial = {
    rows: 6,
    cols: 6,
    tickMs: 120,
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
    ],
    direction: DIRECTIONS.RIGHT,
    queuedDirection: DIRECTIONS.RIGHT,
    food: { x: 4, y: 3 },
    score: 0,
    isPaused: false,
    isGameOver: false,
  };

  const next = step(initial, () => 0);

  assert.equal(next.snake.length, 4);
  assert.deepEqual(next.snake[0], { x: 4, y: 3 });
  assert.equal(next.score, 1);
  assert.equal(next.isGameOver, false);
});

test("step sets game over on wall collision", () => {
  const initial = {
    rows: 4,
    cols: 4,
    tickMs: 120,
    snake: [{ x: 3, y: 0 }],
    direction: DIRECTIONS.RIGHT,
    queuedDirection: DIRECTIONS.RIGHT,
    food: { x: 1, y: 1 },
    score: 0,
    isPaused: false,
    isGameOver: false,
  };

  const next = step(initial, () => 0);

  assert.equal(next.isGameOver, true);
});

test("step sets game over on self collision", () => {
  const initial = {
    rows: 6,
    cols: 6,
    tickMs: 120,
    snake: [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
      { x: 1, y: 2 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ],
    direction: DIRECTIONS.LEFT,
    queuedDirection: DIRECTIONS.DOWN,
    food: { x: 5, y: 5 },
    score: 2,
    isPaused: false,
    isGameOver: false,
  };

  const next = step(initial, () => 0);

  assert.equal(next.isGameOver, true);
});

test("spawnFood never returns snake-occupied cell", () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
  ];

  const food = spawnFood(snake, 2, 3, () => 0);

  assert.deepEqual(food, { x: 0, y: 1 });
  assert.equal(notOnSnake(food, snake), true);
});

test("eating last free cell triggers terminal win state", () => {
  const initial = {
    rows: 1,
    cols: 2,
    tickMs: 120,
    snake: [{ x: 0, y: 0 }],
    direction: DIRECTIONS.RIGHT,
    queuedDirection: DIRECTIONS.RIGHT,
    food: { x: 1, y: 0 },
    score: 0,
    isPaused: false,
    isGameOver: false,
  };

  const next = step(initial, () => 0);

  assert.equal(next.score, 1);
  assert.equal(next.food, null);
  assert.equal(next.isGameOver, true);
});