const socket = io(); 
let matchId = null;
let myId = null;
let opponentId = null;
let currentTurn = null;

socket.on("connect", () => {
  myId = socket.id;
});

socket.on("matchFound", (match) => {
  matchId = match.id;
  currentTurn = match.turn;
  
  opponentId = Object.keys(match.players).find(id => id !== myId);
  
  updateUI(match.players);
  updateTurn();
});

socket.on("update", (data) => {
  if (data.hp) {
    updateHP(data.hp);
  }
  
  if (data.nextTurn) {
    currentTurn = data.nextTurn;
    updateTurn();
  }
  
  if (data.result === "hit") {
    flash(`Hit for ${data.damage}`);
  }
  
  if (data.result === "miss") {
    flash("Miss!");
  }
});

function sendMove(move) {
  if (currentTurn !== myId) {
    flash("Not your turn");
    return;
  }
  
  socket.emit("playerMove", { matchId, move });
}

function updateUI(players) {
  updateHP({
    [myId]: players[myId].hp,
    [opponentId]: players[opponentId].hp
  });
}

function updateHP(hp) {
  document.getElementById("playerHP").style.width = hp[myId] + "%";
  document.getElementById("enemyHP").style.width = hp[opponentId] + "%";
}

function updateTurn() {
  document.getElementById("status").innerText =
    currentTurn === myId ? "YOUR TURN" : "OPPONENT TURN";
}

function flash(msg) {
  const el = document.getElementById("status");
  el.innerText = msg;
  
  setTimeout(updateTurn, 1000);
}