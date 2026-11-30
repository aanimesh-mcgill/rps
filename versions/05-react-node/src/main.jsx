/**
 * Browser side of version 5. Send one move as JSON and display the returned computer move and result.
 */
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MOVES, emptyScore } from '../game.js';
import './game.css';

// A component receives the current score from App and describes its display in JSX.
function Scoreboard({ score }) {
  return <p>{score.wins} wins · {score.losses} losses · {score.ties} ties</p>;
}

function App() {
  // State holds the score between renders. setScore schedules a new render.
  const [score, setScore] = useState(emptyScore);
  const [status, setStatus] = useState('Pick a move to begin.');
  const [busy, setBusy] = useState(false);

  // Wait for the reply before counting the round. Busy state prevents overlapping UI actions.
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

// Mount the application into the root div provided by index.html.
createRoot(document.getElementById('root')).render(<App />);
