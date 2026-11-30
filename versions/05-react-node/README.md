# Campus RPS with React and Node

Use Node.js 22.12 or later within the 22 release line. Run npm ci.

## Development

1. Run npm run api in one terminal to start Node on port 3001.
2. Run npm run dev in a second terminal and open the Vite address.
3. Play and reset a round. Open DevTools → Network and inspect POST /api/round.
4. Stop Node, play again, and check the visible error. Restart Node and try again.

## Test a production build

Run npm test, npm run build, and npm start. Open http://localhost:3001 after stopping the development API to free that port. Node serves both the compiled React files and the round API. A production host for this combined build needs to run Node and its start command. Use npm ci && npm run build for a build step and npm start for the startup step. The host can supply PORT. Smoke-test POST /api/round after deploying. Firebase Hosting alone serves static files. To use it for this version, pair it with a server runtime and route /api/round to that runtime.

This version focuses on the round and score. Its totals live in React state until reload. The separate Firebase extension in the original reference project covers sign-in, leaderboard, and private game history. The supplied GitHub workflow runs tests and builds React on PRs and main.
