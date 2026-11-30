import { MOVES, outcome, emptyScore } from "./game.js";

const byId = (id) => document.getElementById(id);
let score = emptyScore();

function renderScore() {
  byId('score').textContent = `${score.wins} wins · ${score.losses} losses · ${score.ties} ties`;
}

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

