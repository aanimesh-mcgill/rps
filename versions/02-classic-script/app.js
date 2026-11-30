/**
 * Classic browser script. index.html loads this file with defer, so the controls exist before it attaches click listeners.
 * Inputs: user clicks and a randomly chosen computer move. Output: round message and score in the DOM.
 */
let wins = 0;
let losses = 0;
let ties = 0;

// Input: the lowercase move from the clicked button.
// Result: update one counter, then write the outcome and totals into the page.
function play(player) {
  const moves = ["rock", "paper", "scissors"];
  // Generate a valid index between zero and moves.length - 1.
  const computer = moves[Math.floor(Math.random() * moves.length)];
  let message;

  // A tie is checked first, then the three winning pairs, then the remaining losses.
  if (player === computer) {
    ties += 1;
    message = "Tie.";
  } else if (
    (player === "rock" && computer === "scissors") ||
    (player === "paper" && computer === "rock") ||
    (player === "scissors" && computer === "paper")
  ) {
    wins += 1;
    message = "You win!";
  } else {
    losses += 1;
    message = "Computer wins.";
  }

  document.getElementById("result").textContent =
    "You chose " + player + ". Computer chose " + computer + ". " + message;
  showScore();
}

function showScore() {
  document.getElementById("score").textContent =
    wins + " wins · " + losses + " losses · " + ties + " ties";
}

// Reset clears the in-memory score. Reloading the page has the same effect.
function reset() {
  wins = 0;
  losses = 0;
  ties = 0;
  document.getElementById("result").textContent = "Ready for a new game.";
  showScore();
}

function playRock() {
  play("rock");
}
function playPaper() {
  play("paper");
}
function playScissors() {
  play("scissors");
}

// Pass function names without parentheses so the browser calls them on click.
document.getElementById("rock").addEventListener("click", playRock);
document.getElementById("paper").addEventListener("click", playPaper);
document.getElementById("scissors").addEventListener("click", playScissors);
document.getElementById("reset").addEventListener("click", reset);

