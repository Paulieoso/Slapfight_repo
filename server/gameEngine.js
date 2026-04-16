const { v4: uuidv4 } = require("uuid");

function basePlayer(id) {
  return {
    id,
    hp: 100,
    stamina: 50,
    stats: {
      strength: 10,
      speed: 10,
      defense: 10,
      accuracy: 10
    }
  };
}

function createMatch(p1, p2) {
  return {
    id: uuidv4(),
    player1: p1,
    player2: p2,
    turn: p1,
    players: {
      [p1]: basePlayer(p1),
      [p2]: basePlayer(p2)
    }
  };
}

const moves = {
  light: { multiplier: 1, stamina: 0 },
  heavy: { multiplier: 1.8, stamina: 10 },
  block: { multiplier: 0, stamina: 5 }
};

function handleTurn(match, playerId, moveName) {
  if (match.turn !== playerId) return;

  const attacker = match.players[playerId];
  const defenderId =
    playerId === match.player1 ? match.player2 : match.player1;
  const defender = match.players[defenderId];

  const move = moves[moveName];
  if (!move) return;

  if (attacker.stamina < move.stamina) {
    return { error: "Not enough stamina" };
  }

  attacker.stamina -= move.stamina;

  let hitRoll = Math.random() * attacker.stats.accuracy;

  if (hitRoll < 3) {
    match.turn = defenderId;
    return { result: "miss", nextTurn: defenderId };
  }

  let damage =
    attacker.stats.strength * move.multiplier -
    defender.stats.defense * 0.5;

  damage = Math.max(1, Math.floor(damage));

  defender.hp -= damage;

  match.turn = defenderId;

  return {
    result: "hit",
    damage,
    attacker: playerId,
    defender: defenderId,
    hp: {
      [playerId]: attacker.hp,
      [defenderId]: defender.hp
    },
    nextTurn: defenderId
  };
}

module.exports = { createMatch, handleTurn };