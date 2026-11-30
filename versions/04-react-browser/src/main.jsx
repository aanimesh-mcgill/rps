/**
 * Browser-only React version. Calculate the round locally and update the score using state.
 */
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MOVES, emptyScore, outcome } from '../game.js';
import './game.css';

// A component receives the current score from App and describes its display in JSX.
function Scoreboard({ score }) {
  return <p>{score.wins} wins · {score.losses} losses · {score.ties} ties</p>;
}

function App() {
  // State holds the score between renders. setScore schedules a new render.
  const [score, setScore] = useState(emptyScore);
  const [status, setStatus] = useState('Pick a move to begin.');
  // Run the rule function in the browser, then update the score state.
  function play(player) {
    const computer = MOVES[Math.floor(Math.random() * MOVES.length)];
    const result = outcome(player, computer);
    setScore((previous) => ({ ...previous, [result]: previous[result] + 1 }));
    const message = { wins: 'You win!', losses: 'Computer wins.', ties: 'Tie.' };
    setStatus(`You chose ${player}. Computer chose ${computer}. ${message[result]}`);
  }

  function reset() {
    setScore(emptyScore());
    setStatus('Score reset.');
  }

  return (
    <main className="container">
      <header><p className="kicker">CAMPUS ARCADE</p><h1>Rock Paper Scissors</h1></header>
      <section className="arena" aria-labelledby="play-title">
        <h2 id="play-title">Play a round</h2>
        <div id="moves">
          {MOVES.map((move) => (
            <button key={move} onClick={() => play(move)}>{move}</button>
          ))}
        </div>
        <p id="result" role="status">{status}</p>
        <Scoreboard score={score} />
        <button onClick={reset}>Reset score</button>
      </section>
    </main>
  );
}

// Mount the application into the root div provided by index.html.
createRoot(document.getElementById('root')).render(<App />);
