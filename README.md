# Snake Game

A classic Snake implementation using plain HTML, CSS, and JavaScript with no external dependencies.

## Features

- Deterministic, testable game engine (movement, growth, collisions, food spawning)
- Classic hard-wall boundaries (no wraparound)
- Keyboard controls: Arrow keys + WASD
- Touch/on-screen directional controls
- Pause/resume and restart
- Score tracking and game-over/win states

## Project Structure

- `index.html` - App shell and UI layout
- `styles.css` - Minimal responsive styling
- `src/game-logic.js` - Pure game state logic
- `src/main.js` - Rendering, input wiring, loop orchestration
- `test/game-logic.test.js` - Core logic test coverage
- `scripts/dev-server.js` - Tiny static dev server

## Requirements

- Node.js 18+ (tested with Node 24)

## Getting Started

1. Clone the repository.
2. Install dependencies (none are required, but `npm` runs scripts):
   - `npm install`
3. Start the dev server:
   - `npm run dev`
4. Open `http://localhost:3000`

## Controls

- Move: `Arrow Keys` or `W/A/S/D`
- Pause/Resume: `Space`
- Restart: `R` or the **Restart** button
- Touch: Use on-screen **Up/Left/Down/Right** buttons

## Testing

Run the test suite:

- `npm test`

Current coverage validates:

- Initial state generation
- Direction reversal rules
- Movement tick behavior
- Food consumption and growth
- Wall and self-collision game-over
- Food placement constraints
- Full-board terminal win case

## Manual Verification Checklist

- Snake moves with both keyboard and touch controls.
- Snake cannot immediately reverse direction.
- Eating food increments score and length.
- Wall collisions end the game.
- Self collisions end the game.
- Pause/resume works only while game is active.
- Restart resets score and board state.

## License

MIT