/**
 * Unit tests for the pure game rules. Fixed inputs cover each move pairing without a browser or database.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { outcome, emptyScore } from '../public/game.js';

const moves = ['rock', 'paper', 'scissors'];
const expected = [
  ['ties', 'losses', 'wins'],
  ['wins', 'ties', 'losses'],
  ['losses', 'wins', 'ties'],
];

test('scores all nine combinations', () => {
  moves.forEach((player, row) => {
    moves.forEach((computer, column) => {
      assert.equal(outcome(player, computer), expected[row][column]);
    });
  });
});

test('rejects unsupported moves and creates fresh score objects', () => {
  assert.throws(() => outcome('lizard', 'rock'), RangeError);
  const score = emptyScore();
  score.wins += 1;
  assert.deepEqual(emptyScore(), { wins: 0, losses: 0, ties: 0 });
});
