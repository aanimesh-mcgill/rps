/**
 * Browser entry point for the module version. Import the game rules, attach listeners, and render score in the page.
 */
import { MOVES, outcome, emptyScore } from "./game.js";

// Short DOM lookup. Input: an element's id. Return: the element, or null for an unknown id.
const byId = (id) => document.getElementById(id);
let score = emptyScore();

// Write the current in-memory totals to the page. No database call happens here.
function renderScore() {
  byId('score').textContent = `${score.wins} wins · ${score.losses} losses · ${score.ties} ties`;
}

// Listen on the button container. closest() works even if the click starts on text or an image inside a button.
byId('moves').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-move]');
  if (!button) return;
  const player = button.dataset.move;
  const computer = MOVES[Math.floor(Math.random() * MOVES.length)];
  const result = outcome(player, computer);
  score[result] += 1;
  const message = { wins: 'You win!', losses: 'Computer wins.', ties: 'Tie.' };
  byId('result').textContent = `You chose ${player}. Computer chose ${computer}. ${message[result]}`;
  renderScore();
});

byId('reset').addEventListener('click', () => {
  score = emptyScore();
  renderScore();
  byId('result').textContent = 'Local score reset.';
});

