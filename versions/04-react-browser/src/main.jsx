import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MOVES, emptyScore, outcome } from '../game.js';
import './game.css';

function Scoreboard({ score }) {
  return <p>{score.wins} wins · {score.losses} losses · {score.ties} ties</p>;
}

function App() {
  const [score, setScore] = useState(emptyScore);
  const [status, setStatus] = useState('Pick a move to begin.');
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

createRoot(document.getElementById('root')).render(<App />);
