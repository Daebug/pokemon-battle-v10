import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBattle } from '../../contexts/BattleContext';
import BattleControls from './BattleControls';
import { formatPokemonName } from '../../utils/pokemonUtils';

const SingleBattle = ({ onBackToSetup }) => {
  const { currentBattle, executePlayerMoveSingle, battleAnimation, clearBattleAnimation } = useBattle();
  const [showVictoryScreen, setShowVictoryScreen] = useState(false);
  
  // Initialize moves for the player's Pokémon
  const [movesList, setMovesList] = useState([]);
  
  useEffect(() => {
    if (currentBattle?.playerPokemon?.moves) {
      const moves = currentBattle.playerPokemon.moves.slice(0, 4).map(move => {
        // If move is just a string (name), create a basic move object
        if (typeof move === 'string') {
          return {
            name: move,
            type: currentBattle.playerPokemon.types[0],
            power: 50,
            accuracy: 95
          };
        }
        return move;
      });
      setMovesList(moves);
    }
  }, [currentBattle]);
  
  // Handle battle animations
  useEffect(() => {
    if (battleAnimation) {
      const timer = setTimeout(() => {
        clearBattleAnimation();
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [battleAnimation, clearBattleAnimation]);
  
  // Check for battle over state
  useEffect(() => {
    if (currentBattle?.battleOver && !showVictoryScreen) {
      // Wait a moment before showing victory screen
      const timer = setTimeout(() => {
        setShowVictoryScreen(true);
      }, 1500);
      
      return () => clearTimeout(timer);
    }
  }, [currentBattle, showVictoryScreen]);
  
  if (!currentBattle) {
    return (
      <div className="text-center py-10">
        <p className="text-xl font-press-start text-red-500">Battle not initialized.</p>
        <button
          onClick={onBackToSetup}
          className="mt-6 pokemon-button-secondary"
        >
          Back to Setup
        </button>
      </div>
    );
  }
  
  const { playerPokemon, aiPokemon, battleLog, isPlayerTurn, battleOver, winner } = currentBattle;
  
  // Get the HP values safely
  const getMaxHp = (pokemon) => {
    // Handle different stats formats
    if (pokemon.stats.hp !== undefined) {
      return pokemon.stats.hp;
    }
    
    // Handle array of stats format
    if (Array.isArray(pokemon.stats)) {
      const hpStat = pokemon.stats.find(stat => 
        stat.stat?.name === 'hp' || 
        (typeof stat.stat === 'string' && stat.stat === 'hp')
      );
      return hpStat ? hpStat.base_stat : 100;
    }
    
    // Default fallback
    return 100;
  };
  
  // Calculate HP percentages safely
  const playerMaxHp = getMaxHp(playerPokemon);
  const aiMaxHp = getMaxHp(aiPokemon);
  
  const playerHpPercent = Math.max(0, Math.round((playerPokemon.currentHP / playerMaxHp) * 100)) || 0;
  const aiHpPercent = Math.max(0, Math.round((aiPokemon.currentHP / aiMaxHp) * 100)) || 0;
  
  // Helper function to get HP bar color
  const getHpColor = (percentage) => {
    if (percentage < 20) return 'bg-red-500';
    if (percentage < 50) return 'bg-yellow-500';
    return 'bg-green-500';
  };
  
  // Victory screen
  if (showVictoryScreen) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="pixel-border bg-white rounded-xl p-6 text-center"
      >
        <h2 className="font-press-start text-2xl mb-6">
          {winner === 'player' ? 'Victory!' : 'Defeat!'}
        </h2>
        
        <div className="flex justify-center items-center space-x-8 mb-6">
          <div className="text-center">
            <img
              src={playerPokemon.sprites.front_default}
              alt={playerPokemon.name}
              className={`w-32 h-32 object-contain mx-auto ${winner === 'player' ? 'animate-bounce-slow' : 'opacity-50'}`}
            />
            <div className="font-semibold">{formatPokemonName(playerPokemon.name)}</div>
            <div className={winner === 'player' ? 'text-green-500 font-bold' : 'text-red-500'}>
              {winner === 'player' ? 'WINNER' : 'FAINTED'}
            </div>
          </div>
          <div className="text-2xl font-press-start">VS</div>
          <div className="text-center">
            <img
              src={aiPokemon.sprites.front_default}
              alt={aiPokemon.name}
              className={`w-32 h-32 object-contain mx-auto ${winner === 'ai' ? 'animate-bounce-slow' : 'opacity-50'}`}
            />
            <div className="font-semibold">{formatPokemonName(aiPokemon.name)}</div>
            <div className={winner === 'ai' ? 'text-green-500 font-bold' : 'text-red-500'}>
              {winner === 'ai' ? 'WINNER' : 'FAINTED'}
            </div>
          </div>
        </div>
        
        <div className="mt-6 bg-gray-100 p-4 rounded-lg max-h-40 overflow-y-auto text-left">
          <h3 className="font-press-start text-sm mb-2">Battle Log</h3>
          <ul className="space-y-1 text-sm">
            {battleLog.map((log, index) => (
              <li key={index} className="border-b border-gray-200 pb-1">
                {log}
              </li>
            ))}
          </ul>
        </div>
        
        <div className="mt-8 space-x-4">
          <button
            onClick={onBackToSetup}
            className="pokemon-button-secondary"
          >
            New Battle
          </button>
        </div>
      </motion.div>
    );
  }
  
  return (
    <div className="pixel-border bg-white rounded-xl overflow-hidden">
      {/* Battle arena */}
      <div 
        className="h-64 md:h-80 lg:h-96 bg-cover bg-center bg-no-repeat relative"
        style={{ backgroundImage: "url('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/dream-world/poke-ball.png')", backgroundSize: "100px", backgroundColor: "#f0f0f0" }}
      >
        {/* AI Pokémon */}
        <div className="absolute top-4 right-4 w-40">
          <div className="bg-white rounded-lg p-2 mb-2 shadow-md">
            <div className="flex justify-between items-center mb-1">
              <div className="font-press-start text-xs">{formatPokemonName(aiPokemon.name)}</div>
              <div className="text-xs">Lv.50</div>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className={`h-full ${getHpColor(aiHpPercent)}`}
                initial={{ width: 0 }}
                animate={{ width: `${aiHpPercent}%` }}
                transition={{ duration: 0.5 }}
              ></motion.div>
            </div>
            <div className="text-right text-xs mt-1">
              {aiPokemon.currentHP}/{aiMaxHp}
            </div>
          </div>
          
          <AnimatePresence>
            <motion.div
              className={`relative ${battleAnimation?.type === 'player-attack' ? 'battle-shake' : ''}`}
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <img 
                src={aiPokemon.sprites.front_default}
                alt={aiPokemon.name}
                className="w-20 h-20 object-contain ml-auto"
              />
            </motion.div>
          </AnimatePresence>
        </div>
        
        {/* Player Pokémon */}
        <div className="absolute bottom-4 left-4 w-40">
          <AnimatePresence>
            <motion.div
              className={`relative ${battleAnimation?.type === 'ai-attack' ? 'battle-shake' : ''}`}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <img 
                src={playerPokemon.sprites.back_default || playerPokemon.sprites.front_default}
                alt={playerPokemon.name}
                className="w-24 h-24 object-contain"
              />
            </motion.div>
          </AnimatePresence>
          
          <div className="bg-white rounded-lg p-2 shadow-md">
            <div className="flex justify-between items-center mb-1">
              <div className="font-press-start text-xs">{formatPokemonName(playerPokemon.name)}</div>
              <div className="text-xs">Lv.50</div>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className={`h-full ${getHpColor(playerHpPercent)}`}
                initial={{ width: 0 }}
                animate={{ width: `${playerHpPercent}%` }}
                transition={{ duration: 0.5 }}
              ></motion.div>
            </div>
            <div className="text-right text-xs mt-1">
              {playerPokemon.currentHP}/{playerMaxHp}
            </div>
          </div>
        </div>
        
        {/* Battle animation effect overlay */}
        {battleAnimation && (
          <div 
            className={`absolute inset-0 pointer-events-none ${
              battleAnimation.effectiveness > 1 
                ? 'bg-green-500' 
                : battleAnimation.effectiveness < 1 
                  ? 'bg-red-500' 
                  : 'bg-white'
            } opacity-20`}
          ></div>
        )}
      </div>
      
      {/* Battle interface */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
        {/* Battle log */}
        <div className="bg-gray-100 rounded-lg p-3 max-h-40 overflow-y-auto order-2 md:order-1">
          <h3 className="font-press-start text-sm mb-2">Battle Log</h3>
          <ul className="space-y-1">
            {battleLog.slice(-6).map((log, index) => (
              <li key={index} className={index === battleLog.length - 1 ? 'font-bold' : ''}>
                {log}
              </li>
            ))}
          </ul>
        </div>
        
        {/* Battle controls */}
        <div className="order-1 md:order-2">
          <BattleControls
            isTurn={isPlayerTurn && !battleOver}
            moves={movesList}
            onMoveSelect={(move) => executePlayerMoveSingle(move)}
          />
        </div>
      </div>
    </div>
  );
};

export default SingleBattle;