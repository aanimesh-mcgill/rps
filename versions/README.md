# RPS versions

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
