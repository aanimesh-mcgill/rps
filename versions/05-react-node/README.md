# Version 5 · React and Node

React sends `POST /api/round` with `{"player":"rock"}`. Node chooses the other move and returns `{"computer":"paper","result":"losses"}`. The browser displays the reply and keeps the counters.

## A. Run on your machine or share on your local network

Install Node.js 22. From this folder run `npm ci`, `npm run build`, and `npm start`. Open http://localhost:3001. For another device on the same network, have it open `http://YOUR_LOCAL_IP:3001`. Use `ipconfig` on Windows or System Settings → Network on macOS to find the address. If it fails, check the host firewall and whether the network isolates devices. Stop Node with Ctrl+C when finished. For development use `npm run api` and `npm run dev` in two terminals and open the Vite URL.

## B. Run on Firebase

Hosting serves the built React app. Cloud Functions runs the Node logic. The Hosting rewrite forwards `/api/round` to `rpsRound`. On a Blaze project, a Firebase administrator can deploy it from the repo root:

```sh
npx firebase-tools login
npx firebase-tools deploy --config firebase.node.json --only functions:rpsRound --project rpsapp-ccdf1
```

Then in GitHub → Settings → Secrets and variables → Actions → Variables, set `RPS_NODE_HOSTED` to `true` and manually run the Hosting workflow on main. It checks that the function responds before replacing the v5 setup page with the playable React app. When teaching with a different Firebase project, update the project ID and health-check URL in the workflow. Deploy the function again after backend changes.

## File guide

| File | What it does |
| --- | --- |
| `index.html`, `src/main.jsx`, `src/game.css` | Browser shell, React interaction, and styles |
| `game.js` | Shared moves and winner logic |
| `server.js` | Local HTTP server and shared round handler |
| `firebase-function.js` | Cloud Function adapter for the same round handler |
| `vite.config.js` | Local development proxy to port 3001 |
| `test/server.test.js` | Local unit and HTTP integration tests |
| `package.json`, `package-lock.json` | Commands, dependencies, and exact dependency versions |
