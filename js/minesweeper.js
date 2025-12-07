const boardElement = document.getElementById("board");
const startBtn = document.getElementById("start");
const minesLeftSpan = document.getElementById("minesLeft");

const size = 8;
const minesCount = 10;
let board = [];
let flags = 0;
let gameOver = false;

startBtn.addEventListener("click", startGame);

function startGame() {
  boardElement.innerHTML = "";
  board = [];
  flags = 0;
  gameOver = false;
  minesLeftSpan.textContent = minesCount;

  for (let i = 0; i < size; i++) {
    board[i] = [];
    for (let j = 0; j < size; j++) {
      board[i][j] = { mine: false, open: false, adjacent: 0, flagged: false };
    }
  }

  // Colocar minas
  let placed = 0;
  while (placed < minesCount) {
    const x = Math.floor(Math.random() * size);
    const y = Math.floor(Math.random() * size);
    if (!board[x][y].mine) {
      board[x][y].mine = true;
      placed++;
    }
  }

  // Calcular minas adyacentes
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      if (board[i][j].mine) continue;

      let count = 0;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const nx = i + dx;
          const ny = j + dy;
          if (
            nx >= 0 && nx < size &&
            ny >= 0 && ny < size &&
            board[nx][ny].mine
          ) {
            count++;
          }
        }
      }
      board[i][j].adjacent = count;
    }
  }

  renderBoard();
}

function renderBoard() {
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");

      cell.addEventListener("click", () => handleClick(i, j));

      // ✅ CLICK DERECHO → BANDERA
      cell.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        toggleFlag(i, j);
      });

      boardElement.appendChild(cell);
    }
  }
}

function handleClick(x, y) {
  if (gameOver) return;

  const cellData = board[x][y];
  const index = x * size + y;
  const cellDiv = boardElement.children[index];

  if (cellData.open || cellData.flagged) return;

  cellData.open = true;
  cellDiv.classList.add("open");

  if (cellData.mine) {
    cellDiv.classList.add("mine");
    cellDiv.textContent = "💣";
    revealAllMines();
    gameOver = true;
    alert("💥 GAME OVER");
  } else {
    if (cellData.adjacent > 0) {
      cellDiv.textContent = cellData.adjacent;
    } else {
      openNeighbors(x, y);
    }

    checkVictory();
  }
}

// ✅ ABRIR EN CASCADA
function openNeighbors(x, y) {
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      const nx = x + dx;
      const ny = y + dy;

      if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
        const cell = board[nx][ny];
        if (!cell.open && !cell.mine) {
          handleClick(nx, ny);
        }
      }
    }
  }
}

// ✅ BANDERA CON CLICK DERECHO
function toggleFlag(x, y) {
  if (gameOver) return;

  const cellData = board[x][y];
  const index = x * size + y;
  const cellDiv = boardElement.children[index];

  if (cellData.open) return;

  cellData.flagged = !cellData.flagged;

  if (cellData.flagged) {
    cellDiv.textContent = "🚩";
    flags++;
  } else {
    cellDiv.textContent = "";
    flags--;
  }

  minesLeftSpan.textContent = minesCount - flags;
}

// ✅ MOSTRAR TODAS LAS MINAS
function revealAllMines() {
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      if (board[i][j].mine) {
        const index = i * size + j;
        const cellDiv = boardElement.children[index];
        cellDiv.textContent = "💣";
        cellDiv.classList.add("mine");
      }
    }
  }
}

// ✅ DETECTAR VICTORIA
function checkVictory() {
  let opened = 0;

  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      if (board[i][j].open) opened++;
    }
  }

  if (opened === size * size - minesCount) {
    gameOver = true;
    alert("🎉 ¡VICTORIA!");
  }
}