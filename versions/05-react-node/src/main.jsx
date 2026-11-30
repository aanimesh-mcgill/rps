import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MOVES, emptyScore } from '../game.js';
import './game.css';

function Scoreboard({ score }) {
  return <p>{score.wins} wins · {score.losses} losses · {score.ties} ties</p>;
}

function App() {
  const [score, setScore] = useState(emptyScore);
  const [status, setStatus] = useState('Pick a move to begin.');
  const [busy, setBusy] = useState(false);

  async function play(player) {
    setBusy(true);
    setStatus('Waiting for the server…');
    try {
      const response = await fetch('/api/round', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player }),
      });
      if (!response.ok) throw new Error('Round request failed');
      const { computer, result } = await response.json();
      setScore((previous) => ({ ...previous, [result]: previous[result] + 1 }));
      const message = { wins: 'You win!', losses: 'Computer wins.', ties: 'Tie.' };
      setStatus(`You chose ${player}. Computer chose ${computer}. ${message[result]}`);
    } catch (error) {
      console.error(error);
      setStatus('Could not play a round. Check that the Node server is running.');
    } finally {
      setBusy(false);
    }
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
            <button key={move} disabled={busy} onClick={() => play(move)}>{move}</button>
          ))}
        </div>
        <p id="result" role="status">{status}</p>
        <Scoreboard score={score} />
        <button disabled={busy} onClick={reset}>Reset score</button>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
