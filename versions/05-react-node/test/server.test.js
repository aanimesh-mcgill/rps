/**
 * Server integration tests. Use a temporary local port and check both accepted moves and rejected requests.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp, playRound } from '../server.js';

test('chooses a computer move and returns the result', () => {
  assert.deepEqual(playRound('paper', () => 0), { computer: 'rock', result: 'wins' });
  assert.throws(() => playRound('apple'), RangeError);
});

test('accepts a valid HTTP round and rejects invalid input', async (context) => {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  context.after(() => new Promise((done) => server.close(done)));
  const url = 'http://127.0.0.1:' + server.address().port + '/api/round';
  const post = (body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
  const valid = await post('{"player":"rock"}');
  assert.equal(valid.status, 200);
  const { computer, result } = await valid.json();
  assert.equal(result, { rock: 'ties', paper: 'losses', scissors: 'wins' }[computer]);
  assert.equal((await post('{"player":"apple"}')).status, 400);
  assert.equal((await post('{')).status, 400);
  assert.equal((await fetch(url)).status, 405);
});
