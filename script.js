// ===== CONFIG =====
const LEVELS = {
  easy:   { rows: 3, cols: 4 },
  medium: { rows: 4, cols: 4 },
  hard:   { rows: 4, cols: 6 }
};

const EMOJI_SETS = {
  animals:  ["🐶","🐱","🦊","🐻","🐼","🐯","🦁","🐮","🐵","🐸","🐨","🦉"],
  fruits:   ["🍎","🍌","🍓","🍇","🍒","🍍","🍉","🍑","🥝","🍋","🍊","🍐"],
  vehicles: ["🚗","🚌","🚒","🚑","🛵","🚂","🚁","🚓","🚕","🚚","✈️","🚲"],
  emojis:   ["😎","😂","😍","😡","🥳","🤩","🤖","👻","🔥","⭐","😇","🥶"]
};

// ===== STATE =====
let totalPlayers = 1;
let currentPlayer = 1;

let levelKey = "easy";
let categoryKey = "animals";

let firstCard = null;
let secondCard = null;
let lockBoard = false;

let score = 0;
let playerScores = [0, 0];

let matchesFound = 0;
let matchesNeeded = 0;

// ===== DOM =====
const cardGrid      = document.getElementById("cardGrid");
const scoreValue    = document.getElementById("scoreValue");
const p1ScoreEl     = document.getElementById("p1Score");
const p2ScoreEl     = document.getElementById("p2Score");
const p1Box         = document.getElementById("p1Box");
const p2Box         = document.getElementById("p2Box");

const sidebar       = document.getElementById("sidebar");
const menuBtn       = document.getElementById("menuBtn");
const closeSidebar  = document.getElementById("closeSidebar");

const playersSelect   = document.getElementById("playersSelect");
const levelSelect     = document.getElementById("levelSelect");
const categorySelect  = document.getElementById("categorySelect");

const startBtn      = document.getElementById("startBtn");
const resetBtn      = document.getElementById("resetBtn");
const quickStartBtn = document.getElementById("quickStartBtn");

// ===== HELPERS =====
function shuffle(arr) {
  return arr.sort(() => Math.random() - 0.5);
}

// ===== UI UPDATE =====
// function updateUI() {
//   scoreValue.textContent  = score;
//   p1ScoreEl.textContent   = playerScores[0];
//   p2ScoreEl.textContent   = playerScores[1];

//   // Highlight active player
//   if (totalPlayers === 2) {
//     p1Box.classList.toggle("active-player", currentPlayer === 1);
//     p2Box.classList.toggle("active-player", currentPlayer === 2);
//   } else {
//     // Single player: always highlight P1 only
//     p1Box.classList.add("active-player");
//     p2Box.classList.remove("active-player");
//   }
// }

function updateUI() {
  scoreValue.textContent = score;
  p1ScoreEl.textContent = playerScores[0];
  p2ScoreEl.textContent = playerScores[1];

  if (totalPlayers === 2) {
    p2Box.style.display = "block";
    p1Box.style.display = "block";

    p1Box.classList.toggle("active-player", currentPlayer === 1);
    p2Box.classList.toggle("active-player", currentPlayer === 2);
    totalBox.classList.remove("active-player");

  } else {
    p2Box.style.display = "none";  // 🔥 Hidden completely
    p1Box.style.display = "block";

    p1Box.classList.add("active-player");
    totalBox.classList.add("active-player");
  }
}



// ===== BOARD & CARDS =====
function generateBoard() {
  cardGrid.innerHTML = "";

  const { rows, cols } = LEVELS[levelKey];
  const totalCards = rows * cols;
  matchesNeeded = totalCards / 2;
  matchesFound = 0;

  cardGrid.style.gridTemplateColumns = `repeat(${cols}, var(--card-width))`;

  const set = EMOJI_SETS[categoryKey];
  const selected = shuffle([...set]).slice(0, matchesNeeded);
  const deck = shuffle([...selected, ...selected]);

  deck.forEach(emoji => {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.emoji = emoji;

    card.innerHTML = `
      <div class="card-inner">
        <div class="face back">?</div>
        <div class="face front">${emoji}</div>
      </div>
    `;

    card.addEventListener("click", () => onCardClick(card));
    cardGrid.appendChild(card);
  });
}

// ===== AUTO REVEAL =====
function autoReveal() {
  const cards = Array.from(document.querySelectorAll(".card"));
  if (!cards.length) return;

  lockBoard = true;
  cardGrid.classList.add("disabled");

  // Flip all with stagger
  cards.forEach((card, i) => {
    setTimeout(() => {
      card.classList.add("flipped");
    }, 70 * i);
  });

  // Then unflip all
  const totalTime = 70 * cards.length + 1000;
  setTimeout(() => {
    cards.forEach((card, i) => {
      setTimeout(() => {
        card.classList.remove("flipped");
        if (i === cards.length - 1) {
          lockBoard = false;
          cardGrid.classList.remove("disabled");
        }
      }, 40 * i);
    });
  }, totalTime);
}

// ===== GAME LOGIC =====
function onCardClick(card) {
  if (lockBoard) return;
  if (card.classList.contains("matched")) return;
  if (card === firstCard) return;

  card.classList.add("flipped");

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  checkMatch();
}

function checkMatch() {
  const isMatch = firstCard.dataset.emoji === secondCard.dataset.emoji;

  if (isMatch) {
    handleMatch();
  } else {
    handleMismatch();
  }
}

function handleMatch() {
  firstCard.classList.add("matched");
  secondCard.classList.add("matched");
  matchesFound++;

  if (totalPlayers === 1) {
    playerScores[0] += 1;
  } else {
    playerScores[currentPlayer - 1] += 1;
  }

  // Total score = total matched pairs * 10
  score = (playerScores[0] + playerScores[1]) * 10;

  resetTurn();
  updateUI();

  if (matchesFound === matchesNeeded) {
    handleWin();
  }
}

function handleMismatch() {
  lockBoard = true;

  setTimeout(() => {
    firstCard.classList.remove("flipped");
    secondCard.classList.remove("flipped");

    if (totalPlayers === 2) {
      currentPlayer = currentPlayer === 1 ? 2 : 1;
    }

    resetTurn();
    updateUI();
  }, 800);
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

// ===== START / RESET GAME =====
function resetState() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  score = 0;
  playerScores = [0, 0];
  matchesFound = 0;
  currentPlayer = 1;
}

function startGame() {
  totalPlayers = parseInt(playersSelect.value, 10);
  levelKey = levelSelect.value;
  categoryKey = categorySelect.value;

// layout shifting for medium and hard levels
    const gameContainer = document.querySelector(".game-container");

  if (levelKey === "easy") {
    gameContainer.classList.remove("split-layout");
  } else {
    gameContainer.classList.add("split-layout");
  }

  resetState();
  generateBoard();
  updateUI();
  autoReveal();
}

// function quickStart() {
//   // Defaults
//   playersSelect.value  = "1";
//   levelSelect.value    = "easy";
//   categorySelect.value = "animals";

//   sidebar.classList.remove("open");
//   startGame();
// }

function quickStart() {
  // Do NOT change selections here
  sidebar.classList.remove("open");
  startGame();
}


// ===== WIN / END =====
function handleWin() {
  lockBoard = true;
  cardGrid.classList.add("disabled");

  let message = "";

  if (totalPlayers === 1) {
    message =
      `🎉 You matched all cards!\n` +
      `Score: ${score}\nP1 Pairs: ${playerScores[0]}`;
  } else {
    if (playerScores[0] > playerScores[1]) {
      message = `🎉 Player 1 Wins!\nP1: ${playerScores[0]} | P2: ${playerScores[1]}`;
    } else if (playerScores[1] > playerScores[0]) {
      message = `🎉 Player 2 Wins!\nP1: ${playerScores[0]} | P2: ${playerScores[1]}`;
    } else {
      message = `🤝 It's a Tie!\nP1: ${playerScores[0]} | P2: ${playerScores[1]}`;
    }
  }

  updateUI();
  alert(message);
}

// ===== SIDEBAR & BUTTON EVENTS =====
// menuBtn.addEventListener("click", () => {
//   sidebar.classList.add("open");
// });

menuBtn.addEventListener("click", () => {
  sidebar.classList.toggle("open");
});


closeSidebar.addEventListener("click", () => {
  sidebar.classList.remove("open");
});

startBtn.addEventListener("click", () => {
  sidebar.classList.remove("open");
  startGame();
});

resetBtn.addEventListener("click", () => {
  startGame();
});

quickStartBtn.addEventListener("click", quickStart);

// Close sidebar when clicking outside
document.addEventListener("click", (event) => {
  if (
    sidebar.classList.contains("open") &&
    !sidebar.contains(event.target) &&
    !menuBtn.contains(event.target)
  ) {
    sidebar.classList.remove("open");
  }
});


// Initial UI
updateUI();
