let wins = 0;
let losses = 0;
let ties = 0;

function play(player) {
  const moves = ["rock", "paper", "scissors"];
  const computer = moves[Math.floor(Math.random() * moves.length)];
  let message;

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

document.getElementById("rock").addEventListener("click", playRock);
document.getElementById("paper").addEventListener("click", playPaper);
document.getElementById("scissors").addEventListener("click", playScissors);
document.getElementById("reset").addEventListener("click", reset);

