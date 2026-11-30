/**
 * Firebase browser entry point. Play and score locally while collecting a list of rounds. Pass finished games to the cloud module when Firebase is configured.
 */
import { MOVES, outcome, emptyScore } from './game.js';
import firebaseConfig from './firebase-config.js';

// Short DOM lookup. Input: an element's id. Return: the element, or null for an unknown id.
const byId = (id) => document.getElementById(id);
let score = emptyScore();
let rounds = [];
let locked = false;

// Write the current in-memory totals to the page. No database call happens here.
function renderScore() {
  byId('score').textContent = `${score.wins} wins · ${score.losses} losses · ${score.ties} ties`;
}

// Listen on the button container. closest() works even if the click starts on text or an image inside a button.
byId('moves').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-move]');
  if (!button || locked) return;
  if (rounds.length >= 50) {
    byId('result').textContent = '50 rounds played. Save or reset to start a new game.';
    return;
  }
  const player = button.dataset.move;
  const computer = MOVES[Math.floor(Math.random() * MOVES.length)];
  const result = outcome(player, computer);
  score[result] += 1;
  rounds.push({ player, computer, result });
  const message = { wins: 'You win!', losses: 'Computer wins.', ties: 'Tie.' };
  byId('result').textContent = `You chose ${player}. Computer chose ${computer}. ${message[result]}`;
  renderScore();
});

function resetGame() {
  score = emptyScore();
  rounds = [];
  renderScore();
  byId('result').textContent = 'Ready for a new game.';
}

byId('reset').addEventListener('click', () => {
  if (!locked) resetGame();
});

// Render public summary fields as text so aliases cannot become HTML.
function showLeaderboard(entries) {
  byId('leaderboard-list').replaceChildren(...entries.map(({ alias, wins, losses, ties }) => {
    const item = document.createElement('li');
    item.textContent = `${alias} · ${wins} wins, ${losses} losses, ${ties} ties`;
    return item;
  }));
}

async function loadSampleLeaderboard() {
  try {
    const response = await fetch('./leaderboard.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    showLeaderboard(await response.json());
    byId('leaderboard-status').textContent = 'Sample leaderboard · Firebase is disconnected.';
  } catch (error) {
    byId('leaderboard-status').textContent = 'Could not load the sample leaderboard.';
    console.error(error);
  }
}

if (firebaseConfig) {
  try {
    const { connectCloud } = await import('./cloud.js');
    connectCloud(firebaseConfig, {
      getGame: () => ({ ...score, rounds: [...rounds] }),
      setLocked: (value) => { locked = value; },
      resetGame,
      showLeaderboard,
    });
  } catch (error) {
    byId('account').textContent = 'Firebase setup failed. Check the browser console.';
    byId('leaderboard-status').textContent = 'Leaderboard unavailable.';
    console.error(error);
  }
} else {
  byId('account').textContent = 'Connect Firebase to sign in and save your games.';
  loadSampleLeaderboard();
}
