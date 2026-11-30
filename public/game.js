export const MOVES = ['rock', 'paper', 'scissors'];

export function outcome(player, computer) {
  if (!MOVES.includes(player) || !MOVES.includes(computer)) {
    throw new RangeError('Unknown move');
  }
  if (player === computer) return 'ties';
  const beats = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
  return beats[player] === computer ? 'wins' : 'losses';
}

export function emptyScore() {
  return { wins: 0, losses: 0, ties: 0 };
}
