# RPS versions

[Architecture diagrams for all six versions](https://rpsapp-ccdf1.web.app/versions/) · [Version 5 local, shared-network, and Firebase setup](https://rpsapp-ccdf1.web.app/v5/)

[Illustrated version guide](https://rpsapp-ccdf1.web.app/versions/) · [Image-button example](https://rpsapp-ccdf1.web.app/v1/images.html)

| Version | Flow | Benefit | Trade-off |
| --- | --- | --- | --- |
| [One HTML file](https://rpsapp-ccdf1.web.app/v1/) | Button → onclick → if / else if / else → score | Opens directly in the browser. | HTML and behavior get harder to scan in a large file. |
| [Classic JavaScript](https://rpsapp-ccdf1.web.app/v2/) | Button → app.js listener → rules → score | The markup is easier to read. | UI and rules still share a script. |
| [Browser modules](https://rpsapp-ccdf1.web.app/v3/) | Button → app.js → game.js → result | Reuse and test rules on their own. | Requires imports and a local HTTP server. |
| [React in the browser](https://rpsapp-ccdf1.web.app/v4/) | Button → local rules → setScore → React renders | Keeps several parts of the screen in sync. | Adds JSX, packages, and a build step. |
| [React + Node](https://rpsapp-ccdf1.web.app/v5/) | React → HTTP request → Node → JSON reply | A server can decide rounds for multiple clients. | Requires a running Node process. Requests can fail. |
| [Firebase game](https://rpsapp-ccdf1.web.app/v6/) | Browser → Google sign-in → Firestore → history and leaderboard | Saved games survive reload. | Requires Firebase setup and access rules. |

Open each folder as a separate project. Build the same idea one step at a time.

| Version | Where the round is decided | How to run |
| --- | --- | --- |
| [01 Single HTML file](01-single-html/) | Browser. HTML buttons call named functions with `onclick`. | Open `index.html` directly. |
| [02 Classic script](02-classic-script/) | Browser. A separate `app.js` registers listeners using named functions. No imports. | Open `index.html` directly. |
| [03 Browser modules](03-browser-modules/) | Browser. `app.js` imports the rules from `game.js`. | In the folder, run `npx http-server . -c-1`. |
| [04 React in the browser](04-react-browser/) | Browser. React displays the state and calls the rules locally. | With Node.js 22.12+, run `npm ci` and `npm run dev` in the folder. |
| [05 React and Node](05-react-node/) | Node server. React sends the move over HTTP and displays the response. | Run `npm ci`, then `npm run api` and `npm run dev` in two terminals. Open the Vite URL. |

Hosted versions: [directory](https://rpsapp-ccdf1.web.app/versions/), [v1](https://rpsapp-ccdf1.web.app/v1/), [v2](https://rpsapp-ccdf1.web.app/v2/), [v3](https://rpsapp-ccdf1.web.app/v3/), [v4](https://rpsapp-ccdf1.web.app/v4/), [v5 setup](https://rpsapp-ccdf1.web.app/v5/), and [v6](https://rpsapp-ccdf1.web.app/v6/).

Version 1 is a single-player game. It keeps the counters while the page is open. Reloading clears them. The same folder contains `index.html` with direct DOM calls and `helper.html` with the named helper. Both teach the `if` / `else if` / `else` decision.

The [Firebase demo](../public/) is the browser-module version extended with sign-in, game history, and the leaderboard.

## Three ways to find an HTML element

Given `<p id="score"></p>`, the browser keeps an element representing that paragraph. Each example puts text in the same paragraph.

```js
// 1. Call the browser method directly.
document.getElementById("score").textContent = "1 win";

// 2. Give the lookup a name using a function declaration.
function byId(id) {
  return document.getElementById(id);
}
byId("score").textContent = "1 win";

// 3. Store the same function in a const using an arrow.
const findById = (id) => document.getElementById(id);
findById("score").textContent = "1 win";
```

`id` is the parameter. `"score"` is the argument. The arrow returns the expression after `=>`. The return value is the element. It is `null` if no element has that ID. Use the direct call while learning or for one lookup. A named helper makes the repeated lookup shorter. See versions 02 and 03 for those approaches.

## Why split app.js and game.js?

`game.js` answers questions like “Does paper beat rock?” and can run in a unit test without a browser. `app.js` listens to clicks, calls the rules, updates the counters, and shows the result. React and Node reuse the rules. A small project can start with a single script, as versions 01 and 02 do.


## How to read the files

- An HTML file sets up inputs (buttons) and output elements (the result and score). CSS controls how those elements look. The three PNGs in v1 are visual labels for moves.
- Classic `app.js` handles clicks and updates output. Module versions factor the decision into `game.js`, which takes two moves and returns the result. React entry points render the UI from state.
- The v5 server takes a move in a JSON request and returns a computer move and result. Its Vite configuration forwards requests during local development. The Firebase function adapter does the same job in the cloud.
- The v6 web configuration points the browser at Firebase. The cloud module saves and reads game data. `leaderboard.json` contains example rows for disconnected mode. `firestore.rules` controls access to every database path.
- `package.json` defines commands and dependency ranges. `package-lock.json` records the exact dependency tree. `firebase.json` configures Hosting and Firestore Rules, and `firebase.node.json` selects the Node function source. These JSON files use a format that does not support comments.
- The GitHub workflow builds and deploys the numbered pages. The Rules publishing script activates the checked-in access rules. Test files check inputs against expected results.
