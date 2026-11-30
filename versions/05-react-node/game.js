/**
 * Shared Rock Paper Scissors rules. This file does not read HTML or perform a network request.
 */
// Both sides must choose one of these exact lowercase strings.
export const MOVES = ['rock', 'paper', 'scissors'];

// Inputs: valid player and computer moves. Returns the score property to increment.
// Invalid moves throw RangeError so callers can handle bad input explicitly.
export function outcome(player, computer) {
  if (!MOVES.includes(player) || !MOVES.includes(computer)) {
    throw new RangeError('Unknown move');
  }
  if (player === computer) return 'ties';
  const beats = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
  return beats[player] === computer ? 'wins' : 'losses';
}

// A new call returns a fresh score object with all counters set to zero.
export function emptyScore() {
  return { wins: 0, losses: 0, ties: 0 };
}
