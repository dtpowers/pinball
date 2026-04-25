let currentScore = 0;

export function addScore(points) {
  currentScore += points;
  return currentScore;
}

export function getScore() { return currentScore; }
export function resetScore() { currentScore = 0; }

export function getHighScore() {
  return parseInt(localStorage.getItem('pinball_highscore') || '0', 10);
}

export function saveHighScore() {
  const high = getHighScore();
  if (currentScore > high) {
    localStorage.setItem('pinball_highscore', currentScore.toString());
  }
}
