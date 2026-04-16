const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const { createMatch, handleTurn } = require("./gameEngine");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

let waitingPlayer = null;
let matches = {};

// Serve client
app.use(express.static(path.join(__dirname, "client")));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "client/index.html"));
});

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);
  
  if (waitingPlayer) {
    const match = createMatch(waitingPlayer, socket.id);
    matches[match.id] = match;
    
    io.to(waitingPlayer).emit("matchFound", match);
    io.to(socket.id).emit("matchFound", match);
    
    waitingPlayer = null;
  } else {
    waitingPlayer = socket.id;
  }
  
  socket.on("playerMove", ({ matchId, move }) => {
    const match = matches[matchId];
    if (!match) return;
    
    const result = handleTurn(match, socket.id, move);
    
    io.to(match.player1).emit("update", result);
    io.to(match.player2).emit("update", result);
  });
  
  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.id);
  });
});

// 🔑 REQUIRED for Railway
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("Server running on " + PORT));