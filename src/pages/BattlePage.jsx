import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Swords, AlertCircle } from 'lucide-react';
import { useBattle } from '../contexts/BattleContext';
import { useTeams } from '../contexts/TeamsContext';
import SingleBattle from '../components/battle/SingleBattle';
import TeamBattle from '../components/battle/TeamBattle';
import { fetchPokemons, fetchPokemonDetail } from '../services/api';
import { formatPokemonName, getTypeColor, simplifyPokemonData } from '../utils/pokemonUtils';

const BattlePage = () => {
  const [searchParams] = useSearchParams();
  const initialTeamId = searchParams.get('team');
  
  const { 
    currentBattle, 
    battleType, 
    difficulty, 
    startSingleBattle, 
    startTeamBattle, 
    endBattle,
    setDifficultyLevel
  } = useBattle();
  
  const { teams, getTeamById } = useTeams();
  
  const [selectedPokemon, setSelectedPokemon] = useState(null);
  const [aiPokemon, setAiPokemon] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [aiTeam, setAiTeam] = useState(null);
  const [mode, setMode] = useState(initialTeamId ? 'team' : 'single');
  const [setupStep, setSetupStep] = useState('select-mode');
  const [availablePokemons, setAvailablePokemons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load the team from URL parameter if exists
  useEffect(() => {
    const loadInitialTeam = async () => {
      if (initialTeamId) {
        try {
          const team = await getTeamById(initialTeamId);
          if (team) {
            setSelectedTeam(team);
            setSetupStep('select-opponent');
          }
        } catch (error) {
          console.error('Error loading team:', error);
          setError('Failed to load the selected team.');
        }
      }
    };

    loadInitialTeam();
  }, [initialTeamId, getTeamById]);

  // Fetch available Pokémon when needed
  useEffect(() => {
    const fetchAvailablePokemon = async () => {
      if (
        (setupStep === 'select-pokemon' && mode === 'single') || 
        (setupStep === 'select-opponent' && !aiPokemon)
      ) {
        try {
          setLoading(true);
          // Fetch 30 random Pokémon for selection
          const randomOffset = Math.floor(Math.random() * 770); // PokeAPI has around 800 Pokémon
          const response = await fetchPokemons(30, randomOffset);
          const results = response.results;
          
          // Fetch detailed information for each pokemon
          const detailedPokemons = await Promise.all(
            results.map(async (pokemon) => {
              const pokemonDetail = await fetchPokemonDetail(pokemon.name);
              return pokemonDetail;
            })
          );
          
          setAvailablePokemons(detailedPokemons);
          setError(null);
        } catch (error) {
          console.error('Error fetching pokemons:', error);
          setError('Failed to load Pokémon data. Please try again later.');
        } finally {
          setLoading(false);
        }
      }
    };

    fetchAvailablePokemon();
  }, [setupStep, mode, aiPokemon]);

  // Handle selecting mode
  const handleSelectMode = (selectedMode) => {
    setMode(selectedMode);
    setSetupStep(selectedMode === 'single' ? 'select-pokemon' : 'select-team');
  };

  // Handle selecting a Pokémon for single battle
  const handleSelectPokemon = (pokemon) => {
    setSelectedPokemon(pokemon);
    setSetupStep('select-opponent');
  };

  // Handle selecting an opponent
  const handleSelectOpponent = (opponent) => {
    setAiPokemon(opponent);
    setSetupStep('select-difficulty');
  };

  // Handle selecting a team
  const handleSelectTeam = (team) => {
    setSelectedTeam(team);
    setSetupStep('select-opponent');
  };

  // Handle random opponent selection
  const handleRandomOpponent = async () => {
    try {
      setLoading(true);
      
      if (mode === 'single') {
        // Select a random Pokémon from available
        const randomIndex = Math.floor(Math.random() * availablePokemons.length);
        setAiPokemon(availablePokemons[randomIndex]);
      } else {
        // Create a random team of 3-6 Pokémon
        const teamSize = Math.floor(Math.random() * 4) + 3; // 3-6 Pokémon
        const aiTeamPokemons = [];
        
        for (let i = 0; i < teamSize; i++) {
          const randomIndex = Math.floor(Math.random() * availablePokemons.length);
          const pokemon = availablePokemons[randomIndex];
          
          // Simplify the data structure to match team Pokémon format
          const simplifiedPokemon = simplifyPokemonData(pokemon);
          
          aiTeamPokemons.push(simplifiedPokemon);
          
          // Remove from available to avoid duplicates
          availablePokemons.splice(randomIndex, 1);
        }
        
        setAiTeam({
          id: 'ai-team',
          name: 'AI Team',
          pokemons: aiTeamPokemons
        });
      }
      
      setSetupStep('select-difficulty');
    } catch (error) {
      console.error('Error creating random opponent:', error);
      setError('Failed to create random opponent. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle difficulty selection
  const handleSelectDifficulty = (selectedDifficulty) => {
    setDifficultyLevel(selectedDifficulty);
    setSetupStep('confirm');
  };

  // Handle starting the battle
  const handleStartBattle = () => {
    if (mode === 'single') {
      startSingleBattle(selectedPokemon, aiPokemon);
    } else {
      startTeamBattle(selectedTeam.pokemons, aiTeam.pokemons);
    }
    setSetupStep('battle');
  };

  // Handle going back to setup
  const handleBackToSetup = () => {
    endBattle();
    setSetupStep('select-mode');
    setSelectedPokemon(null);
    setAiPokemon(null);
    setSelectedTeam(null);
    setAiTeam(null);
  };

  // Select opponent for team battle
  const handleSelectTeamOpponent = (team) => {
    setAiTeam(team);
    setSetupStep('select-difficulty');
  };

  // Render based on current setup step
  const renderSetupStep = () => {
    switch (setupStep) {
      case 'select-mode':
        return (
          <div className="text-center">
            <h2 className="font-press-start text-2xl mb-8">Choose Battle Mode</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
              <button
                onClick={() => handleSelectMode('single')}
                className="pixel-border bg-white p-6 rounded-xl hover:bg-gray-50 transition-colors flex flex-col items-center"
              >
                <div className="bg-red-500 text-white rounded-full p-4 mb-4">
                  <Swords size={32} />
                </div>
                <h3 className="font-press-start text-lg mb-2">Single Battle</h3>
                <p className="text-gray-600">1v1 Pokémon battle. Choose your fighter!</p>
              </button>
              
              <button
                onClick={() => handleSelectMode('team')}
                className="pixel-border bg-white p-6 rounded-xl hover:bg-gray-50 transition-colors flex flex-col items-center"
              >
                <div className="bg-blue-500 text-white rounded-full p-4 mb-4">
                  <Swords size={32} />
                </div>
                <h3 className="font-press-start text-lg mb-2">Team Battle</h3>
                <p className="text-gray-600">Team vs Team battle with up to 6 Pokémon each.</p>
              </button>
            </div>
          </div>
        );
      
      case 'select-pokemon':
        return (
          <div>
            <h2 className="font-press-start text-2xl mb-4 text-center">Choose Your Pokémon</h2>
            
            {loading ? (
              <div className="text-center py-6">
                <div className="animate-spin h-12 w-12 border-4 border-red-500 border-t-transparent rounded-full mx-auto"></div>
                <p className="mt-4">Loading Pokémon...</p>
              </div>
            ) : error ? (
              <div className="text-center py-6">
                <p className="text-red-500">{error}</p>
                <button
                  onClick={() => setSetupStep('select-mode')}
                  className="mt-4 pokemon-button-secondary"
                >
                  Go Back
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mt-6">
                {availablePokemons.map((pokemon) => (
                  <button
                    key={pokemon.id}
                    onClick={() => handleSelectPokemon(pokemon)}
                    className="pixel-border bg-white p-3 rounded-lg hover:bg-gray-50 transition-colors flex flex-col items-center"
                  >
                    <img
                      src={pokemon.sprites.front_default}
                      alt={pokemon.name}
                      className="w-20 h-20 object-contain"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                      }}
                    />
                    <div className="text-xs text-gray-500">#{pokemon.id}</div>
                    <div className="font-semibold">{formatPokemonName(pokemon.name)}</div>
                    <div className="flex space-x-1 mt-1">
                      {pokemon.types.map((typeInfo) => (
                        <span
                          key={typeInfo.type.name}
                          className="px-1 py-0.5 rounded text-white text-xs uppercase"
                          style={{ backgroundColor: getTypeColor(typeInfo.type.name) }}
                        >
                          {typeInfo.type.name}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            )}
            
            <div className="mt-6 text-center">
              <button
                onClick={() => setSetupStep('select-mode')}
                className="pokemon-button-secondary"
              >
                Back
              </button>
            </div>
          </div>
        );
      
      case 'select-team':
        return (
          <div>
            <h2 className="font-press-start text-2xl mb-4 text-center">Choose Your Team</h2>
            
            {teams.length === 0 ? (
              <div className="text-center py-6 pixel-border bg-white rounded-xl p-6">
                <p className="text-xl font-pixel mb-6">You haven't created any teams yet!</p>
                <Link to="/teams" className="pokemon-button-primary">
                  Create a Team
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                {teams.map((team) => (
                  <button
                    key={team.id}
                    onClick={() => handleSelectTeam(team)}
                    className="pixel-border bg-white p-4 rounded-xl hover:bg-gray-50 transition-colors text-left"
                  >
                    <h3 className="font-press-start text-lg mb-2">{team.name}</h3>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {team.pokemons.map((pokemon) => (
                        <div key={`${team.id}-${pokemon.id}`} className="flex items-center">
                          <img
                            src={pokemon.sprite}
                            alt={pokemon.name}
                            className="w-8 h-8 object-contain"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 text-sm text-gray-500">
                      {team.pokemons.length} Pokémon
                    </div>
                  </button>
                ))}
              </div>
            )}
            
            <div className="mt-6 text-center">
              <button
                onClick={() => setSetupStep('select-mode')}
                className="pokemon-button-secondary"
              >
                Back
              </button>
            </div>
          </div>
        );
      
      case 'select-opponent':
        return (
          <div>
            <h2 className="font-press-start text-2xl mb-4 text-center">Choose Your Opponent</h2>
            
            {mode === 'single' ? (
              <div className="text-center mb-6">
                <div className="mb-4 inline-block">
                  <div className="pixel-border bg-white p-3 rounded-lg">
                    <img
                      src={selectedPokemon.sprites.front_default}
                      alt={selectedPokemon.name}
                      className="w-24 h-24 object-contain mx-auto"
                    />
                    <div className="font-semibold">{formatPokemonName(selectedPokemon.name)}</div>
                  </div>
                </div>
                <p className="text-lg">VS</p>
                <p className="mb-4">Choose an opponent or select a random one.</p>
                
                <button
                  onClick={handleRandomOpponent}
                  className="pokemon-button-primary mb-6"
                  disabled={loading}
                >
                  {loading ? 'Selecting...' : 'Random Opponent'}
                </button>
                
                {loading ? (
                  <div className="text-center py-6">
                    <div className="animate-spin h-12 w-12 border-4 border-red-500 border-t-transparent rounded-full mx-auto"></div>
                  </div>
                ) : error ? (
                  <div className="text-center py-6">
                    <p className="text-red-500">{error}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mt-6">
                    {availablePokemons.map((pokemon) => (
                      <button
                        key={pokemon.id}
                        onClick={() => handleSelectOpponent(pokemon)}
                        className="pixel-border bg-white p-3 rounded-lg hover:bg-gray-50 transition-colors flex flex-col items-center"
                      >
                        <img
                          src={pokemon.sprites.front_default}
                          alt={pokemon.name}
                          className="w-20 h-20 object-contain"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                          }}
                        />
                        <div className="text-xs text-gray-500">#{pokemon.id}</div>
                        <div className="font-semibold">{formatPokemonName(pokemon.name)}</div>
                        <div className="flex space-x-1 mt-1">
                          {pokemon.types.map((typeInfo) => (
                            <span
                              key={typeInfo.type.name}
                              className="px-1 py-0.5 rounded text-white text-xs uppercase"
                              style={{ backgroundColor: getTypeColor(typeInfo.type.name) }}
                            >
                              {typeInfo.type.name}
                            </span>
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center mb-6">
                <div className="mb-4 inline-block">
                  <div className="pixel-border bg-white p-3 rounded-lg">
                    <h3 className="font-press-start text-lg mb-2">{selectedTeam.name}</h3>
                    <div className="flex flex-wrap justify-center gap-2">
                      {selectedTeam.pokemons.map((pokemon) => (
                        <img
                          key={`${selectedTeam.id}-${pokemon.id}`}
                          src={pokemon.sprite}
                          alt={pokemon.name}
                          className="w-12 h-12 object-contain"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-lg">VS</p>
                <p className="mb-4">Choose a team or create a random opponent team.</p>
                
                <button
                  onClick={handleRandomOpponent}
                  className="pokemon-button-primary mb-6"
                  disabled={loading}
                >
                  {loading ? 'Creating...' : 'Random Opponent Team'}
                </button>
                
                {loading ? (
                  <div className="text-center py-6">
                    <div className="animate-spin h-12 w-12 border-4 border-red-500 border-t-transparent rounded-full mx-auto"></div>
                  </div>
                ) : error ? (
                  <div className="text-center py-6">
                    <p className="text-red-500">{error}</p>
                  </div>
                ) : teams.length > 1 ? (
                  <div className="mt-6">
                    <h3 className="font-press-start text-lg mb-4">Or select another team:</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {teams
                        .filter(team => team.id !== selectedTeam.id)
                        .map((team) => (
                          <button
                            key={team.id}
                            onClick={() => handleSelectTeamOpponent(team)}
                            className="pixel-border bg-white p-4 rounded-xl hover:bg-gray-50 transition-colors text-left"
                          >
                            <h3 className="font-press-start text-lg mb-2">{team.name}</h3>
                            <div className="flex flex-wrap gap-2 mt-3">
                              {team.pokemons.map((pokemon) => (
                                <div key={`${team.id}-${pokemon.id}`} className="flex items-center">
                                  <img
                                    src={pokemon.sprite}
                                    alt={pokemon.name}
                                    className="w-8 h-8 object-contain"
                                    onError={(e) => {
                                      e.target.onerror = null;
                                      e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                                    }}
                                  />
                                </div>
                              ))}
                            </div>
                            <div className="mt-2 text-sm text-gray-500">
                              {team.pokemons.length} Pokémon
                            </div>
                          </button>
                        ))}
                    </div>
                  </div>
                ) : null}
              </div>
            )}
            
            <div className="mt-6 text-center">
              <button
                onClick={() => setSetupStep(mode === 'single' ? 'select-pokemon' : 'select-team')}
                className="pokemon-button-secondary"
              >
                Back
              </button>
            </div>
          </div>
        );
      
      case 'select-difficulty':
        return (
          <div className="text-center">
            <h2 className="font-press-start text-2xl mb-8">Select Difficulty</h2>
            
            <div className="max-w-md mx-auto">
              <div className="pixel-border bg-white p-6 rounded-xl mb-8">
                {mode === 'single' ? (
                  <div className="flex justify-center items-center space-x-8 mb-6">
                    <div className="text-center">
                      <img
                        src={selectedPokemon.sprites.front_default}
                        alt={selectedPokemon.name}
                        className="w-24 h-24 object-contain mx-auto"
                      />
                      <div className="font-semibold">{formatPokemonName(selectedPokemon.name)}</div>
                    </div>
                    <div className="text-2xl font-press-start">VS</div>
                    <div className="text-center">
                      <img
                        src={aiPokemon.sprites.front_default}
                        alt={aiPokemon.name}
                        className="w-24 h-24 object-contain mx-auto"
                      />
                      <div className="font-semibold">{formatPokemonName(aiPokemon.name)}</div>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-center items-center space-x-8 mb-6">
                    <div className="text-center">
                      <h3 className="font-press-start text-lg mb-2">{selectedTeam.name}</h3>
                      <div className="flex flex-wrap justify-center gap-2">
                        {selectedTeam.pokemons.map((pokemon) => (
                          <img
                            key={`${selectedTeam.id}-${pokemon.id}`}
                            src={pokemon.sprite}
                            alt={pokemon.name}
                            className="w-10 h-10 object-contain"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                            }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="text-2xl font-press-start">VS</div>
                    <div className="text-center">
                      <h3 className="font-press-start text-lg mb-2">{aiTeam.name}</h3>
                      <div className="flex flex-wrap justify-center gap-2">
                        {aiTeam.pokemons.map((pokemon) => (
                          <img
                            key={`ai-team-${pokemon.id}`}
                            src={pokemon.sprites?.front_default || pokemon.sprite}
                            alt={pokemon.name}
                            className="w-10 h-10 object-contain"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <p className="mb-6">Choose the difficulty of your opponent:</p>
              
              <div className="space-y-4">
                <button
                  onClick={() => handleSelectDifficulty('easy')}
                  className="w-full pixel-border bg-green-100 hover:bg-green-200 p-4 rounded-xl transition-colors text-left"
                >
                  <h3 className="font-press-start text-lg text-green-700 mb-1">Easy</h3>
                  <p className="text-sm text-green-600">
                    For beginners. The AI will make random moves without strategy.
                  </p>
                </button>
                
                <button
                  onClick={() => handleSelectDifficulty('medium')}
                  className="w-full pixel-border bg-yellow-100 hover:bg-yellow-200 p-4 rounded-xl transition-colors text-left"
                >
                  <h3 className="font-press-start text-lg text-yellow-700 mb-1">Medium</h3>
                  <p className="text-sm text-yellow-600">
                    Balanced difficulty. The AI will sometimes use strategic moves.
                  </p>
                </button>
                
                <button
                  onClick={() => handleSelectDifficulty('hard')}
                  className="w-full pixel-border bg-red-100 hover:bg-red-200 p-4 rounded-xl transition-colors text-left"
                >
                  <h3 className="font-press-start text-lg text-red-700 mb-1">Hard</h3>
                  <p className="text-sm text-red-600">
                    For experienced trainers. The AI will use optimal strategy.
                  </p>
                </button>
              </div>
            </div>
            
            <div className="mt-6">
              <button
                onClick={() => setSetupStep('select-opponent')}
                className="pokemon-button-secondary"
              >
                Back
              </button>
            </div>
          </div>
        );
      
      case 'confirm':
        return (
          <div className="text-center">
            <h2 className="font-press-start text-2xl mb-8">Ready to Battle!</h2>
            
            <div className="pixel-border bg-white p-6 rounded-xl mb-8 max-w-xl mx-auto">
              {mode === 'single' ? (
                <div className="flex justify-center items-center space-x-8 mb-6">
                  <div className="text-center">
                    <img
                      src={selectedPokemon.sprites.front_default}
                      alt={selectedPokemon.name}
                      className="w-24 h-24 object-contain mx-auto"
                    />
                    <div className="font-semibold">{formatPokemonName(selectedPokemon.name)}</div>
                  </div>
                  <div className="text-2xl font-press-start">VS</div>
                  <div className="text-center">
                    <img
                      src={aiPokemon.sprites.front_default}
                      alt={aiPokemon.name}
                      className="w-24 h-24 object-contain mx-auto"
                    />
                    <div className="font-semibold">{formatPokemonName(aiPokemon.name)}</div>
                  </div>
                </div>
              ) : (
                <div className="flex justify-center items-center space-x-8 mb-6">
                  <div className="text-center">
                    <h3 className="font-press-start text-lg mb-2">{selectedTeam.name}</h3>
                    <div className="flex flex-wrap justify-center gap-2">
                      {selectedTeam.pokemons.map((pokemon) => (
                        <img
                          key={`${selectedTeam.id}-${pokemon.id}`}
                          src={pokemon.sprite}
                          alt={pokemon.name}
                          className="w-10 h-10 object-contain"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="text-2xl font-press-start">VS</div>
                  <div className="text-center">
                    <h3 className="font-press-start text-lg mb-2">{aiTeam.name}</h3>
                    <div className="flex flex-wrap justify-center gap-2">
                      {aiTeam.pokemons.map((pokemon) => (
                        <img
                          key={`ai-team-${pokemon.id}`}
                          src={pokemon.sprites?.front_default || pokemon.sprite}
                          alt={pokemon.name}
                          className="w-10 h-10 object-contain"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              
              <div className="bg-gray-100 p-3 rounded-lg">
                <h3 className="font-press-start text-sm mb-2">Battle Settings</h3>
                <div className="text-sm">
                  <div><span className="font-semibold">Mode:</span> {mode === 'single' ? 'Single Battle' : 'Team Battle'}</div>
                  <div><span className="font-semibold">Difficulty:</span> {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}</div>
                </div>
              </div>
            </div>
            
            <p className="mb-6">The first Pokémon to faint loses the battle. Are you ready?</p>
            
            <div className="space-x-4">
              <button
                onClick={() => setSetupStep('select-difficulty')}
                className="pokemon-button-secondary"
              >
                Back
              </button>
              
              <button
                onClick={handleStartBattle}
                className="pokemon-button-primary"
              >
                Start Battle!
              </button>
            </div>
          </div>
        );
      
      case 'battle':
        return (
          <div>
            {currentBattle ? (
              mode === 'single' ? (
                <SingleBattle onBackToSetup={handleBackToSetup} />
              ) : (
                <TeamBattle onBackToSetup={handleBackToSetup} />
              )
            ) : (
              <div className="text-center py-10">
                <div className="flex items-center justify-center">
                  <AlertCircle className="text-red-500 mr-2" size={24} />
                  <p className="text-xl font-press-start text-red-500">Battle not initialized properly.</p>
                </div>
                <button
                  onClick={handleBackToSetup}
                  className="mt-6 pokemon-button-secondary"
                >
                  Back to Setup
                </button>
              </div>
            )}
          </div>
        );
      
      default:
        return (
          <div className="text-center py-10">
            <p className="text-xl font-press-start text-red-500">Something went wrong.</p>
            <button
              onClick={() => setSetupStep('select-mode')}
              className="mt-6 pokemon-button-secondary"
            >
              Restart
            </button>
          </div>
        );
    }
  };

  return (
    <motion.div 
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center justify-center mb-2">
        <Swords className="text-red-500 mr-2" size={28} />
        <h1 className="game-title text-center">Battle Arena</h1>
      </div>
      
      {renderSetupStep()}
    </motion.div>
  );
};

export default BattlePage;