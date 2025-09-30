import { createContext, useState, useEffect, useContext } from 'react';
import { getBattleHistory, addBattleRecord } from '../services/api';
import { 
  initializeSingleBattle, 
  initializeTeamBattle,
  calculateDamage,
  calculateRemainingHP,
  hasFainted,
  switchToNextPokemon,
  isTeamDefeated,
  selectBestMove,
  doesMoveHit,
  generateBattleMessage,
  createBattleRecord
} from '../utils/battleUtils';

const BattleContext = createContext();

export const useBattle = () => useContext(BattleContext);

export const BattleProvider = ({ children }) => {
  const [battleHistory, setBattleHistory] = useState([]);
  const [currentBattle, setCurrentBattle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [battleType, setBattleType] = useState('single'); // 'single' or 'team'
  const [difficulty, setDifficulty] = useState('medium'); // 'easy', 'medium', or 'hard'
  const [battleAnimation, setBattleAnimation] = useState(null);

  useEffect(() => {
    const fetchBattleHistory = async () => {
      try {
        setLoading(true);
        const data = await getBattleHistory();
        setBattleHistory(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching battle history:', err);
        setError('Failed to load battle history. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchBattleHistory();
  }, []);

// Start a single battle
const startSingleBattle = (playerPokemon, aiPokemon) => {
    setBattleType('single');
    const newBattle = initializeSingleBattle(playerPokemon, aiPokemon);
    setCurrentBattle(newBattle);
    
    // If AI goes first, trigger their turn after a short delay
    if (!newBattle.isPlayerTurn) {
      setTimeout(() => {
        executeAIMoveSingle(newBattle);
      }, 1000);
    }
  };


// Start a team battle
const startTeamBattle = (playerTeam, aiTeam) => {
    setBattleType('team');
    const newBattle = initializeTeamBattle(playerTeam, aiTeam);
    setCurrentBattle(newBattle);
    
    // If AI goes first, trigger their turn after a short delay
    if (!newBattle.isPlayerTurn) {
      setTimeout(() => {
        executeAIMoveTeam(newBattle);
      }, 1000);
    }
  };

  // Execute a player move for single battle
  const executePlayerMoveSingle = async (move) => {
    if (!currentBattle || currentBattle.battleOver || !move) return;

    // Create a new battle state to avoid mutating the current one
    let newBattle = { ...currentBattle };

    // Player's turn
    if (newBattle.isPlayerTurn) {
      // Determine if the move hits
      const hit = doesMoveHit(move);

      let result = { damage: 0, effectiveness: 1, isCritical: false };

      if (hit) {
        // Calculate damage
        result = calculateDamage(
          newBattle.playerPokemon, 
          newBattle.aiPokemon, 
          move
        );

        // Apply damage to AI Pokémon
        const newHP = calculateRemainingHP(newBattle.aiPokemon.currentHP, result.damage);
        newBattle.aiPokemon = {
          ...newBattle.aiPokemon,
          currentHP: newHP
        };

        // Check if AI Pokémon fainted
        if (hasFainted(newBattle.aiPokemon)) {
          newBattle.battleOver = true;
          newBattle.winner = 'player';
        }
      }

      // Generate battle message
      const message = generateBattleMessage(
        newBattle.playerPokemon,
        move,
        newBattle.aiPokemon,
        { hit, ...result }
      );

      newBattle.battleLog = [...newBattle.battleLog, message];
      
      // Show animation
      setBattleAnimation({
        type: 'player-attack',
        hit,
        effectiveness: result.effectiveness
      });

      // Update battle state
      newBattle.isPlayerTurn = false;
      setCurrentBattle(newBattle);

      // AI's turn (if battle not over)
      if (!newBattle.battleOver) {
        // Wait a moment before AI's turn
        setTimeout(() => {
          executeAIMoveSingle(newBattle);
        }, 1500);
      } else {
        // Save battle record
        const record = createBattleRecord(newBattle, 'single');
        const savedRecord = await addBattleRecord(record);
        setBattleHistory(prev => [...prev, savedRecord]);
      }
    }
  };

  // Execute an AI move for single battle
  const executeAIMoveSingle = async (providedBattle = null) => {
    // Use provided battle state if available, otherwise use current state
    const battleToUse = providedBattle || currentBattle;
    
    if (!battleToUse || battleToUse.battleOver) return;

    // Create a new battle state to avoid mutating the current one
    let newBattle = { ...battleToUse };

    // AI should only move if it's not the player's turn
    if (!newBattle.isPlayerTurn) {
      // Select AI move based on difficulty
      const move = selectBestMove(
        newBattle.aiPokemon, 
        newBattle.playerPokemon, 
        difficulty
      );

      // Determine if the move hits
      const hit = doesMoveHit(move);

      let result = { damage: 0, effectiveness: 1, isCritical: false };

      if (hit) {
        // Calculate damage
        result = calculateDamage(
          newBattle.aiPokemon, 
          newBattle.playerPokemon, 
          move
        );

        // Apply damage to player Pokémon
        const newHP = calculateRemainingHP(newBattle.playerPokemon.currentHP, result.damage);
        newBattle.playerPokemon = {
          ...newBattle.playerPokemon,
          currentHP: newHP
        };

        // Check if player Pokémon fainted
        if (hasFainted(newBattle.playerPokemon)) {
          newBattle.battleOver = true;
          newBattle.winner = 'ai';
        }
      }

      // Generate battle message
      const message = generateBattleMessage(
        newBattle.aiPokemon,
        move,
        newBattle.playerPokemon,
        { hit, ...result }
      );

      newBattle.battleLog = [...newBattle.battleLog, message];
      
      // Show animation
      setBattleAnimation({
        type: 'ai-attack',
        hit,
        effectiveness: result.effectiveness
      });

      // Update battle state
      newBattle.isPlayerTurn = true;
      setCurrentBattle(newBattle);

      // If battle is over, save battle record
      if (newBattle.battleOver) {
        const record = createBattleRecord(newBattle, 'single');
        const savedRecord = await addBattleRecord(record);
        setBattleHistory(prev => [...prev, savedRecord]);
      }
    }
  };

  // Execute a player move for team battle
  const executePlayerMoveTeam = async (move) => {
    if (!currentBattle || currentBattle.battleOver || !move) return;

    // Create a new battle state to avoid mutating the current one
    let newBattle = { ...currentBattle };

    // Player's turn
    if (newBattle.isPlayerTurn) {
      const playerPokemon = newBattle.playerTeam[newBattle.currentPlayerPokemon];
      const aiPokemon = newBattle.aiTeam[newBattle.currentAiPokemon];

      // Determine if the move hits
      const hit = doesMoveHit(move);

      let result = { damage: 0, effectiveness: 1, isCritical: false };

      if (hit) {
        // Calculate damage
        result = calculateDamage(playerPokemon, aiPokemon, move);

        // Apply damage to AI Pokémon
        const newHP = calculateRemainingHP(aiPokemon.currentHP, result.damage);
        newBattle.aiTeam[newBattle.currentAiPokemon] = {
          ...aiPokemon,
          currentHP: newHP
        };

        // Check if AI Pokémon fainted
        if (hasFainted(newBattle.aiTeam[newBattle.currentAiPokemon])) {
          // Find next AI Pokémon
          const nextAiPokemon = switchToNextPokemon(newBattle.aiTeam, newBattle.currentAiPokemon);
          
          if (nextAiPokemon === -1) {
            // All AI Pokémon have fainted
            newBattle.battleOver = true;
            newBattle.winner = 'player';
          } else {
            // Switch to next AI Pokémon
            newBattle.currentAiPokemon = nextAiPokemon;
            newBattle.battleLog = [
              ...newBattle.battleLog, 
              `AI sent out ${newBattle.aiTeam[nextAiPokemon].name}!`
            ];
          }
        }
      }

      // Generate battle message
      const message = generateBattleMessage(
        playerPokemon,
        move,
        aiPokemon,
        { hit, ...result }
      );

      newBattle.battleLog = [...newBattle.battleLog, message];
      
      // Show animation
      setBattleAnimation({
        type: 'player-attack',
        hit,
        effectiveness: result.effectiveness
      });

      // Update battle state
      newBattle.isPlayerTurn = false;
      setCurrentBattle(newBattle);

      // AI's turn (if battle not over)
      if (!newBattle.battleOver) {
        // Wait a moment before AI's turn
        setTimeout(() => {
          executeAIMoveTeam(newBattle);
        }, 1500);
      } else {
        // Save battle record
        const record = createBattleRecord(newBattle, 'team');
        const savedRecord = await addBattleRecord(record);
        setBattleHistory(prev => [...prev, savedRecord]);
      }
    }
  };

  // Execute an AI move for team battle
  const executeAIMoveTeam = async (providedBattle = null) => {
    // Use provided battle state if available, otherwise use current state
    const battleToUse = providedBattle || currentBattle;
    
    if (!battleToUse || battleToUse.battleOver) return;

    // Create a new battle state to avoid mutating the current one
    let newBattle = { ...battleToUse };

    // AI should only move if it's not the player's turn
    if (!newBattle.isPlayerTurn) {
      const playerPokemon = newBattle.playerTeam[newBattle.currentPlayerPokemon];
      const aiPokemon = newBattle.aiTeam[newBattle.currentAiPokemon];

      // Select AI move based on difficulty
      const move = selectBestMove(aiPokemon, playerPokemon, difficulty);

      // Determine if the move hits
      const hit = doesMoveHit(move);

      let result = { damage: 0, effectiveness: 1, isCritical: false };

      if (hit) {
        // Calculate damage
        result = calculateDamage(aiPokemon, playerPokemon, move);

        // Apply damage to player Pokémon
        const newHP = calculateRemainingHP(playerPokemon.currentHP, result.damage);
        newBattle.playerTeam[newBattle.currentPlayerPokemon] = {
          ...playerPokemon,
          currentHP: newHP
        };

        // Check if player Pokémon fainted
        if (hasFainted(newBattle.playerTeam[newBattle.currentPlayerPokemon])) {
          // Find next player Pokémon
          const nextPlayerPokemon = switchToNextPokemon(newBattle.playerTeam, newBattle.currentPlayerPokemon);
          
          if (nextPlayerPokemon === -1) {
            // All player Pokémon have fainted
            newBattle.battleOver = true;
            newBattle.winner = 'ai';
          } else {
            // Switch to next player Pokémon
            newBattle.currentPlayerPokemon = nextPlayerPokemon;
            newBattle.battleLog = [
              ...newBattle.battleLog, 
              `You sent out ${newBattle.playerTeam[nextPlayerPokemon].name}!`
            ];
          }
        }
      }

      // Generate battle message
      const message = generateBattleMessage(
        aiPokemon,
        move,
        playerPokemon,
        { hit, ...result }
      );

      newBattle.battleLog = [...newBattle.battleLog, message];
      
      // Show animation
      setBattleAnimation({
        type: 'ai-attack',
        hit,
        effectiveness: result.effectiveness
      });

      // Update battle state
      newBattle.isPlayerTurn = true;
      setCurrentBattle(newBattle);

      // If battle is over, save battle record
      if (newBattle.battleOver) {
        const record = createBattleRecord(newBattle, 'team');
        const savedRecord = await addBattleRecord(record);
        setBattleHistory(prev => [...prev, savedRecord]);
      }
    }
  };

  // Switch player Pokémon in team battle
  const switchPlayerPokemon = (index) => {
    if (!currentBattle || currentBattle.battleOver || battleType !== 'team') return;
    if (index === currentBattle.currentPlayerPokemon) return;
    if (hasFainted(currentBattle.playerTeam[index])) return;

    // Create a new battle state
    const newBattle = { ...currentBattle };
    const oldPokemon = newBattle.playerTeam[newBattle.currentPlayerPokemon].name;
    const newPokemon = newBattle.playerTeam[index].name;

    // Switch Pokémon
    newBattle.currentPlayerPokemon = index;
    newBattle.battleLog = [
      ...newBattle.battleLog,
      `You withdrew ${oldPokemon} and sent out ${newPokemon}!`
    ];

    // Player loses their turn when switching
    newBattle.isPlayerTurn = false;
    setCurrentBattle(newBattle);

    // AI's turn
    setTimeout(() => {
      if (battleType === 'team') {
        executeAIMoveTeam(newBattle);
      } else {
        executeAIMoveSingle(newBattle);
      }
    }, 1000);
  };

  // End the current battle
  const endBattle = () => {
    setCurrentBattle(null);
    setBattleAnimation(null);
  };

  // Set battle difficulty
  const setDifficultyLevel = (level) => {
    if (['easy', 'medium', 'hard'].includes(level)) {
      setDifficulty(level);
    }
  };

  // Clear battle animation
  const clearBattleAnimation = () => {
    setBattleAnimation(null);
  };

  const value = {
    battleHistory,
    currentBattle,
    loading,
    error,
    battleType,
    difficulty,
    battleAnimation,
    startSingleBattle,
    startTeamBattle,
    executePlayerMoveSingle,
    executePlayerMoveTeam,
    switchPlayerPokemon,
    endBattle,
    setDifficultyLevel,
    clearBattleAnimation
  };

  return (
    <BattleContext.Provider value={value}>
      {children}
    </BattleContext.Provider>
  );
};

export default BattleContext;