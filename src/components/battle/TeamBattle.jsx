import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBattle } from '../../contexts/BattleContext';
import BattleControls from './BattleControls';
import { formatPokemonName } from '../../utils/pokemonUtils';

const TeamBattle = ({ onBackToSetup }) => {
  const { 
    currentBattle, 
    executePlayerMoveTeam, 
    switchPlayerPokemon, 
    battleAnimation, 
    clearBattleAnimation 
  } = useBattle();
  
  const [showVictoryScreen, setShowVictoryScreen] = useState(false);
  const [showTeamSwitch, setShowTeamSwitch] = useState(false);
  const [movesList, setMovesList] = useState([]);
  
  // Initialize moves for the current player's Pokémon
  useEffect(() => {
    if (currentBattle?.playerTeam && currentBattle.currentPlayerPokemon !== undefined) {
      const currentPokemon = currentBattle.playerTeam[currentBattle.currentPlayerPokemon];
      
      if (currentPokemon?.moves) {
        const moves = currentPokemon.moves.slice(0, 4).map(move => {
          // If move is just a string (name), create a basic move object
          if (typeof move === 'string') {
            return {
              name: move,
              type: currentPokemon.types[0],
              power: 50,
              accuracy: 95
            };
          }
          return move;
        });
        setMovesList(moves);
      }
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
  
  const { 
    playerTeam, 
    aiTeam, 
    currentPlayerPokemon, 
    currentAiPokemon, 
    battleLog, 
    isPlayerTurn, 
    battleOver, 
    winner 
  } = currentBattle;
  
  // Get current Pokémon
  const playerCurrentPokemon = playerTeam[currentPlayerPokemon];
  const aiCurrentPokemon = aiTeam[currentAiPokemon];
  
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
  const playerMaxHp = getMaxHp(playerCurrentPokemon);
  const aiMaxHp = getMaxHp(aiCurrentPokemon);
  
  const playerHpPercent = Math.max(0, Math.round((playerCurrentPokemon.currentHP / playerMaxHp) * 100)) || 0;
  const aiHpPercent = Math.max(0, Math.round((aiCurrentPokemon.currentHP / aiMaxHp) * 100)) || 0;
  
  // Helper function to get HP bar color
  const getHpColor = (percentage) => {
    if (percentage < 20) return 'bg-red-500';
    if (percentage < 50) return 'bg-yellow-500';
    return 'bg-green-500';
  };
  
  // Handle team switch
  const handleTeamSwitch = (index) => {
    switchPlayerPokemon(index);
    setShowTeamSwitch(false);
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
        
        {/* Player team */}
        <div className="mb-6">
          <h3 className="font-press-start text-lg mb-3">Your Team</h3>
          <div className="flex flex-wrap justify-center gap-4">
            {playerTeam.map((pokemon, index) => (
              <div key={`player-${index}`} className="text-center">
                <img
                  src={pokemon.sprites?.front_default || pokemon.sprite}
                  alt={pokemon.name}
                  className={`w-16 h-16 object-contain ${
                    pokemon.currentHP > 0 ? '' : 'opacity-50 grayscale'
                  }`}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                  }}
                />
                <div className="text-xs font-semibold">{formatPokemonName(pokemon.name)}</div>
                <div className="text-xs">
                  {pokemon.currentHP > 0 ? 
                    `${pokemon.currentHP}/${getMaxHp(pokemon)} HP` : 
                    'Fainted'}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="text-2xl font-press-start mb-6">VS</div>
        
        {/* AI team */}
        <div className="mb-6">
          <h3 className="font-press-start text-lg mb-3">Opponent Team</h3>
          <div className="flex flex-wrap justify-center gap-4">
            {aiTeam.map((pokemon, index) => (
              <div key={`ai-${index}`} className="text-center">
                <img
                  src={pokemon.sprites?.front_default || pokemon.sprite}
                  alt={pokemon.name}
                  className={`w-16 h-16 object-contain ${
                    pokemon.currentHP > 0 ? '' : 'opacity-50 grayscale'
                  }`}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                  }}
                />
                <div className="text-xs font-semibold">{formatPokemonName(pokemon.name)}</div>
                <div className="text-xs">
                  {pokemon.currentHP > 0 ? 
                    `${pokemon.currentHP}/${getMaxHp(pokemon)} HP` : 
                    'Fainted'}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-gray-800 text-white py-3 px-6 rounded-lg inline-block mb-6">
          <h3 className="font-press-start text-lg mb-1">
            {winner === 'player' ? 'You Won!' : 'You Lost!'}
          </h3>
        </div>
        
        <div className="mt-6 bg-gray-100 p-4 rounded-lg max-h-40 overflow-y-auto text-left">
          <h3 className="font-press-start text-sm mb-2">Battle Log</h3>
          <ul className="space-y-1 text-sm">
            {battleLog.slice(-10).map((log, index) => (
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
      {/* Team indicators */}
      <div className="bg-gray-100 px-4 py-2 flex justify-between items-center">
        <div className="flex space-x-1">
          {playerTeam.map((pokemon, index) => (
            <div 
              key={`player-indicator-${index}`}
              className={`w-6 h-6 rounded-full border-2 ${
                index === currentPlayerPokemon 
                  ? 'border-red-500 bg-white' 
                  : pokemon.currentHP <= 0 
                    ? 'border-gray-300 bg-gray-300' 
                    : 'border-green-500 bg-white'
              }`}
            >
              {pokemon.currentHP > 0 && (
                <img
                  src={pokemon.sprites?.front_default || pokemon.sprite}
                  alt=""
                  className="w-full h-full object-contain"
                />
              )}
            </div>
          ))}
        </div>
        <div className="text-sm font-press-start">VS</div>
        <div className="flex space-x-1">
          {aiTeam.map((pokemon, index) => (
            <div 
              key={`ai-indicator-${index}`}
              className={`w-6 h-6 rounded-full border-2 ${
                index === currentAiPokemon 
                  ? 'border-blue-500 bg-white' 
                  : pokemon.currentHP <= 0 
                    ? 'border-gray-300 bg-gray-300' 
                    : 'border-green-500 bg-white'
              }`}
            >
              {pokemon.currentHP > 0 && (
                <img
                  src={pokemon.sprites?.front_default || pokemon.sprite}
                  alt=""
                  className="w-full h-full object-contain"
                />
              )}
            </div>
          ))}
        </div>
      </div>
      
      {/* Battle arena */}
      <div 
        className="h-64 md:h-80 lg:h-96 bg-cover bg-center bg-no-repeat relative"
        style={{ backgroundImage: "url('https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/dream-world/poke-ball.png')", backgroundSize: "100px", backgroundColor: "#f0f0f0" }}
      >
        {/* AI Pokémon */}
        <div className="absolute top-4 right-4 w-40">
          <div className="bg-white rounded-lg p-2 mb-2 shadow-md">
            <div className="flex justify-between items-center mb-1">
              <div className="font-press-start text-xs">{formatPokemonName(aiCurrentPokemon.name)}</div>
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
              {aiCurrentPokemon.currentHP}/{aiMaxHp}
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
                src={aiCurrentPokemon.sprites?.front_default || aiCurrentPokemon.sprite}
                alt={aiCurrentPokemon.name}
                className="w-20 h-20 object-contain ml-auto"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                }}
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
                src={playerCurrentPokemon.sprites?.back_default || 
                     (playerCurrentPokemon.sprites?.front_default || playerCurrentPokemon.sprite)}
                alt={playerCurrentPokemon.name}
                className="w-24 h-24 object-contain"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                }}
              />
            </motion.div>
          </AnimatePresence>
          
          <div className="bg-white rounded-lg p-2 shadow-md">
            <div className="flex justify-between items-center mb-1">
              <div className="font-press-start text-xs">{formatPokemonName(playerCurrentPokemon.name)}</div>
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
              {playerCurrentPokemon.currentHP}/{playerMaxHp}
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
        
        {/* Team switch overlay */}
        {showTeamSwitch && (
          <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center">
            <div className="bg-white rounded-xl p-4 max-w-lg w-full">
              <h3 className="font-press-start text-lg mb-4">Switch Pokémon</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {playerTeam.map((pokemon, index) => {
                  const pokemonMaxHp = getMaxHp(pokemon);
                  return (
                    <button
                      key={`switch-${index}`}
                      className={`p-2 rounded-lg ${
                        index === currentPlayerPokemon
                          ? 'bg-gray-200 cursor-not-allowed'
                          : pokemon.currentHP <= 0
                            ? 'bg-red-100 cursor-not-allowed'
                            : 'bg-green-100 hover:bg-green-200'
                      }`}
                      onClick={() => pokemon.currentHP > 0 && index !== currentPlayerPokemon && handleTeamSwitch(index)}
                      disabled={index === currentPlayerPokemon || pokemon.currentHP <= 0}
                    >
                      <div className="flex flex-col items-center">
                        <img
                          src={pokemon.sprites?.front_default || pokemon.sprite}
                          alt={pokemon.name}
                          className={`w-16 h-16 object-contain ${
                            pokemon.currentHP <= 0 ? 'opacity-50 grayscale' : ''
                          }`}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                          }}
                        />
                        <div className="text-sm font-semibold">{formatPokemonName(pokemon.name)}</div>
                        <div className="text-xs">
                          {pokemon.currentHP}/{pokemonMaxHp} HP
                        </div>
                        {index === currentPlayerPokemon && (
                          <div className="bg-blue-500 text-white text-xs px-2 py-0.5 rounded mt-1">
                            Active
                          </div>
                        )}
                        {pokemon.currentHP <= 0 && (
                          <div className="bg-red-500 text-white text-xs px-2 py-0.5 rounded mt-1">
                            Fainted
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 text-center">
                <button
                  onClick={() => setShowTeamSwitch(false)}
                  className="pokemon-button-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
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
          {isPlayerTurn && !battleOver ? (
            <div className="grid grid-cols-2 gap-2">
              <div className="col-span-2">
                <BattleControls
                  isTurn={isPlayerTurn && !battleOver}
                  moves={movesList}
                  onMoveSelect={(move) => executePlayerMoveTeam(move)}
                />
              </div>
              <button
                onClick={() => setShowTeamSwitch(true)}
                className="pokemon-button-secondary w-full"
                disabled={battleOver}
              >
                Switch Pokémon
              </button>
            </div>
          ) : (
            <div className="bg-gray-100 rounded-lg p-4 text-center h-full flex items-center justify-center">
              <div>
                {battleOver ? (
                  <p className="font-press-start text-lg">Battle Over!</p>
                ) : (
                  <>
                    <p className="font-press-start text-lg mb-2">Opponent's Turn</p>
                    <div className="animate-pulse">Waiting...</div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeamBattle;