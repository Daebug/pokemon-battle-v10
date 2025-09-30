import { typeEffectiveness } from './typeEffectiveness';

// Calculate damage based on attack and defense stats
export const calculateDamage = (attacker, defender, move) => {
  // Base damage formula
  const attackStat = attacker.stats.attack || 50;
  const defenseStat = defender.stats.defense || 50;
  const level = 50; // Default level for battles
  
  // Base power of the move (simplified for this game)
  const power = move.power || 50;
  
  // Calculate base damage
  let damage = Math.floor((2 * level / 5 + 2) * power * (attackStat / defenseStat) / 50) + 2;
  
  // Apply STAB (Same Type Attack Bonus)
  const stab = attacker.types.includes(move.type) ? 1.5 : 1;
  damage = Math.floor(damage * stab);
  
  // Apply type effectiveness
  const effectiveness = calculateTypeEffectiveness(move.type, defender.types);
  damage = Math.floor(damage * effectiveness);
  
  // Apply random factor (85-100%)
  const randomFactor = (Math.random() * 15 + 85) / 100;
  damage = Math.floor(damage * randomFactor);
  
  return {
    damage,
    effectiveness,
    isCritical: Math.random() < 0.0625, // 1/16 chance for critical hit
  };
};

// Calculate type effectiveness
export const calculateTypeEffectiveness = (moveType, defenderTypes) => {
  let effectiveness = 1;
  
  defenderTypes.forEach(defenderType => {
    const multiplier = typeEffectiveness[moveType]?.[defenderType] || 1;
    effectiveness *= multiplier;
  });
  
  return effectiveness;
};

// Get effectiveness message
export const getEffectivenessMessage = (effectiveness) => {
  if (effectiveness === 0) return "It has no effect...";
  if (effectiveness < 1) return "It's not very effective...";
  if (effectiveness > 1) return "It's super effective!";
  return "";
};

// Select a random move for AI
export const selectRandomMove = (pokemon) => {
  const movesList = pokemon.moves || [];
  if (movesList.length === 0) {
    // Default tackle move if no moves available
    return {
      name: 'tackle',
      type: 'normal',
      power: 40,
      accuracy: 100,
    };
  }
  
  const randomIndex = Math.floor(Math.random() * movesList.length);
  return movesList[randomIndex];
};

// AI logic for selecting the best move
export const selectBestMove = (aiPokemon, playerPokemon, difficulty = 'medium') => {
  // Easy difficulty: just pick a random move
  if (difficulty === 'easy') {
    return selectRandomMove(aiPokemon);
  }
  
  const movesList = aiPokemon.moves || [];
  if (movesList.length === 0) {
    return {
      name: 'tackle',
      type: 'normal',
      power: 40,
      accuracy: 100,
    };
  }
  
  // Hard difficulty: select the most effective move
  if (difficulty === 'hard') {
    let bestMove = movesList[0];
    let bestEffectiveness = 0;
    
    movesList.forEach(move => {
      const effectiveness = calculateTypeEffectiveness(move.type, playerPokemon.types);
      if (effectiveness > bestEffectiveness) {
        bestEffectiveness = effectiveness;
        bestMove = move;
      }
    });
    
    return bestMove;
  }
  
  // Medium difficulty: 50% chance of picking the best move, 50% random
  if (Math.random() < 0.5) {
    let bestMove = movesList[0];
    let bestEffectiveness = 0;
    
    movesList.forEach(move => {
      const effectiveness = calculateTypeEffectiveness(move.type, playerPokemon.types);
      if (effectiveness > bestEffectiveness) {
        bestEffectiveness = effectiveness;
        bestMove = move;
      }
    });
    
    return bestMove;
  } else {
    return selectRandomMove(aiPokemon);
  }
};

// Determine if a move hits based on accuracy
export const doesMoveHit = (move) => {
  const accuracy = move.accuracy || 100;
  return Math.random() * 100 < accuracy;
};

// Calculate HP after damage
export const calculateRemainingHP = (currentHP, damage) => {
  return Math.max(0, currentHP - damage);
};

// Check if a Pokémon has fainted
export const hasFainted = (pokemon) => {
  return pokemon.currentHP <= 0;
};

// Determine which Pokémon goes first based on speed
export const determineFirstAttacker = (pokemon1, pokemon2) => {
  const speed1 = pokemon1.stats.speed || 50;
  const speed2 = pokemon2.stats.speed || 50;
  
  if (speed1 > speed2) return 'player';
  if (speed2 > speed1) return 'ai';
  
  // If speed is the same, randomize
  return Math.random() < 0.5 ? 'player' : 'ai';
};

// Generate battle log message
export const generateBattleMessage = (attacker, move, defender, result) => {
  let message = `${attacker.name} used ${move.name}!`;
  
  if (!result.hit) {
    message += " But it missed!";
    return message;
  }
  
  if (result.effectiveness > 0) {
    message += ` ${result.damage} damage!`;
    
    if (result.isCritical) {
      message += " A critical hit!";
    }
    
    if (result.effectiveness !== 1) {
      message += ` ${getEffectivenessMessage(result.effectiveness)}`;
    }
  } else {
    message += " It has no effect...";
  }
  
  if (hasFainted(defender)) {
    message += ` ${defender.name} fainted!`;
  }
  
  return message;
};

// Initialize battle state for a team battle
export const initializeTeamBattle = (playerTeam, aiTeam) => {
  return {
    playerTeam: playerTeam.map(pokemon => ({
      ...pokemon,
      currentHP: pokemon.stats.hp || 100,
    })),
    aiTeam: aiTeam.map(pokemon => ({
      ...pokemon,
      currentHP: pokemon.stats.hp || 100,
    })),
    currentPlayerPokemon: 0,
    currentAiPokemon: 0,
    battleLog: [`Battle started between ${playerTeam[0].name} and ${aiTeam[0].name}!`],
    isPlayerTurn: determineFirstAttacker(playerTeam[0], aiTeam[0]) === 'player',
    battleOver: false,
    winner: null,
  };
};

// Initialize battle state for a single battle
export const initializeSingleBattle = (playerPokemon, aiPokemon) => {
  return {
    playerPokemon: {
      ...playerPokemon,
      currentHP: playerPokemon.stats.hp || 100,
    },
    aiPokemon: {
      ...aiPokemon,
      currentHP: aiPokemon.stats.hp || 100,
    },
    battleLog: [`Battle started between ${playerPokemon.name} and ${aiPokemon.name}!`],
    isPlayerTurn: determineFirstAttacker(playerPokemon, aiPokemon) === 'player',
    battleOver: false,
    winner: null,
  };
};

// Switch to next Pokémon in team
export const switchToNextPokemon = (team, currentIndex) => {
  for (let i = currentIndex + 1; i < team.length; i++) {
    if (!hasFainted(team[i])) {
      return i;
    }
  }
  return -1; // No more Pokémon available
};

// Check if a team has been defeated
export const isTeamDefeated = (team) => {
  return team.every(pokemon => hasFainted(pokemon));
};

// Create a battle record for history
export const createBattleRecord = (battleState, battleType) => {
    const timestamp = new Date().toISOString();
    
    if (battleType === 'single') {
      return {
        id: Date.now(),
        type: 'single',
        timestamp,
        playerPokemon: {
          id: battleState.playerPokemon.id,
          name: battleState.playerPokemon.name,
          sprite: battleState.playerPokemon.sprites?.front_default || battleState.playerPokemon.sprite,
        },
        aiPokemon: {
          id: battleState.aiPokemon.id,
          name: battleState.aiPokemon.name,
          sprite: battleState.aiPokemon.sprites?.front_default || battleState.aiPokemon.sprite,
        },
        winner: battleState.winner,
        log: battleState.battleLog,
      };
    } else {
      return {
        id: Date.now(),
        type: 'team',
        timestamp,
        playerTeam: battleState.playerTeam.map(pokemon => ({
          id: pokemon.id,
          name: pokemon.name,
          sprite: pokemon.sprites?.front_default || pokemon.sprite,
        })),
        aiTeam: battleState.aiTeam.map(pokemon => ({
          id: pokemon.id,
          name: pokemon.name,
          sprite: pokemon.sprites?.front_default || pokemon.sprite,
        })),
        winner: battleState.winner,
        log: battleState.battleLog,
      };
    }
  };