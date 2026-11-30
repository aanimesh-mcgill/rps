import { MOVES, outcome, emptyScore } from './game.js';
import firebaseConfig from './firebase-config.js';

const byId = (id) => document.getElementById(id);
let score = emptyScore();
let rounds = [];
let locked = false;

function renderScore() {
  byId('score').textContent = `${score.wins} wins · ${score.losses} losses · ${score.ties} ties`;
}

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
