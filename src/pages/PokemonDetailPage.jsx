import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Heart, Plus } from 'lucide-react';
import { fetchPokemonDetail, fetchPokemonSpecies, fetchEvolutionChain } from '../services/api';
import { useFavorites } from '../contexts/FavoritesContext';
import { useTeams } from '../contexts/TeamsContext';
import PokemonStats from '../components/pokemon/PokemonStats';
import PokemonMoves from '../components/pokemon/PokemonMoves';
import PokemonEvolution from '../components/pokemon/PokemonEvolution';
import { formatPokemonId, formatPokemonName, getTypeColor } from '../utils/pokemonUtils';

const PokemonDetailPage = () => {
  const { id } = useParams();
  const [pokemon, setPokemon] = useState(null);
  const [species, setSpecies] = useState(null);
  const [evolutionChain, setEvolutionChain] = useState(null);
  const [activeTab, setActiveTab] = useState('stats');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showShiny, setShowShiny] = useState(false);
  const [teamSelectOpen, setTeamSelectOpen] = useState(false);

  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();
  const { teams, addPokemonToTeam } = useTeams();
  
  const [isFavoriteState, setIsFavoriteState] = useState(false);

  useEffect(() => {
    const fetchPokemonData = async () => {
      try {
        setLoading(true);
        
        // Fetch basic pokemon data
        const pokemonData = await fetchPokemonDetail(id);
        setPokemon(pokemonData);
        
        // Check if it's a favorite
        setIsFavoriteState(isFavorite(pokemonData.id));
        
        // Fetch species data
        const speciesData = await fetchPokemonSpecies(pokemonData.id);
        setSpecies(speciesData);
        
        // Fetch evolution chain if available
        if (speciesData.evolution_chain) {
          const evolutionData = await fetchEvolutionChain(speciesData.evolution_chain.url);
          setEvolutionChain(evolutionData);
        }
        
        setError(null);
      } catch (error) {
        console.error('Error fetching Pokémon details:', error);
        setError('Failed to load Pokémon details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchPokemonData();
  }, [id, isFavorite]);

  // Handle favorite button click
  const handleFavoriteClick = async () => {
    let result;
    if (isFavoriteState) {
      result = await removeFromFavorites(pokemon.id);
    } else {
      result = await addToFavorites(pokemon);
    }
    
    if (result) {
      setIsFavoriteState(!isFavoriteState);
    }
  };

  // Handle add to team
  const handleAddToTeam = async (teamId) => {
    try {
      await addPokemonToTeam(teamId, pokemon);
      setTeamSelectOpen(false);
    } catch (error) {
      console.error('Error adding Pokémon to team:', error);
    }
  };

  // Render loading state
  if (loading) {
    return (
      <div className="text-center py-10">
        <div className="animate-spin h-16 w-16 border-4 border-red-500 border-t-transparent rounded-full mx-auto"></div>
        <p className="mt-4 font-pixel text-lg">Loading Pokémon data...</p>
      </div>
    );
  }

  // Render error state
  if (error || !pokemon) {
    return (
      <div className="text-center py-10">
        <p className="text-xl font-press-start text-red-500">{error || 'Pokémon not found.'}</p>
        <Link to="/pokedex" className="mt-6 inline-block pokemon-button-secondary">
          <ArrowLeft size={16} className="inline mr-1" />
          Back to Pokédex
        </Link>
      </div>
    );
  }

  // Format data
  const formattedId = formatPokemonId(pokemon.id);
  const formattedName = formatPokemonName(pokemon.name);
  
  // Get appropriate image based on shiny state
  const pokemonImage = showShiny
    ? pokemon.sprites.other['official-artwork'].front_shiny || pokemon.sprites.front_shiny
    : pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default;

  // Get color based on primary type
  const typeColor = getTypeColor(pokemon.types[0].type.name);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back button */}
      <Link to="/pokedex" className="inline-flex items-center pokemon-button-secondary mb-6">
        <ArrowLeft size={16} className="mr-1" />
        Back to Pokédex
      </Link>

      {/* Pokemon header */}
      <motion.div 
        className="pixel-border bg-white rounded-xl p-6 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ borderColor: typeColor }}
      >
        <div className="md:flex items-center">
          {/* Pokemon image */}
          <div className="md:w-1/3 flex justify-center">
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5 }}
              className="relative"
            >
              <motion.img
                src={pokemonImage}
                alt={pokemon.name}
                className="h-48 w-48 object-contain z-10"
                initial={{ y: 0 }}
                animate={{ y: [0, -10, 0] }}
                transition={{ 
                  duration: 2, 
                  repeat: Infinity, 
                  repeatType: "loop" 
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                }}
              />
              
              {/* Background circle */}
              <div 
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-40 w-40 rounded-full opacity-20 z-0"
                style={{ backgroundColor: typeColor }}
              ></div>
            </motion.div>
          </div>
          
          {/* Pokemon info */}
          <div className="md:w-2/3 md:pl-6 mt-6 md:mt-0">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-gray-500 font-press-start text-sm mb-1">
                  {formattedId}
                </div>
                <h1 className="game-title">{formattedName}</h1>
              </div>
              
              <div className="flex space-x-2">
                {/* Favorite button */}
                <button 
                  className={`p-2 rounded-full transition-colors ${
                    isFavoriteState ? 'bg-red-100 text-red-500' : 'bg-gray-100 text-gray-400 hover:text-red-500'
                  }`}
                  onClick={handleFavoriteClick}
                  aria-label={isFavoriteState ? "Remove from favorites" : "Add to favorites"}
                >
                  <Heart size={24} fill={isFavoriteState ? "#EF4444" : "none"} />
                </button>
                
                {/* Add to team button */}
                <div className="relative">
                  <button 
                    className="p-2 rounded-full bg-blue-100 text-blue-500 hover:bg-blue-200"
                    onClick={() => setTeamSelectOpen(!teamSelectOpen)}
                    aria-label="Add to team"
                  >
                    <Plus size={24} />
                  </button>
                  
                  {/* Team selection dropdown */}
                  {teamSelectOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-lg shadow-lg bg-white z-10 pixel-border overflow-hidden">
                      <div className="p-2 bg-gray-100 font-press-start text-sm">
                        Add to Team
                      </div>
                      {teams.length > 0 ? (
                        <div className="max-h-60 overflow-y-auto">
                          {teams.map(team => (
                            <button
                              key={team.id}
                              className="w-full text-left px-4 py-2 hover:bg-gray-100 transition-colors flex items-center"
                              onClick={() => handleAddToTeam(team.id)}
                            >
                              <img 
                                src={team.pokemons[0]?.sprite} 
                                alt=""
                                className="w-6 h-6 mr-2"
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                                }}
                              />
                              <span>{team.name}</span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="p-4 text-center text-gray-500">
                          No teams created yet.
                          <Link to="/teams" className="block mt-2 text-blue-500 hover:underline">
                            Create a team
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Pokemon types */}
            <div className="flex space-x-2 mt-4">
              {pokemon.types.map((typeInfo) => (
                <span 
                  key={typeInfo.type.name}
                  className="px-3 py-1 rounded-full text-white text-sm uppercase font-semibold"
                  style={{ backgroundColor: getTypeColor(typeInfo.type.name) }}
                >
                  {typeInfo.type.name}
                </span>
              ))}
            </div>
            
            {/* Basic info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="bg-gray-100 p-3 rounded-lg text-center">
                <div className="text-sm text-gray-500">Height</div>
                <div className="font-bold">{pokemon.height / 10} m</div>
              </div>
              <div className="bg-gray-100 p-3 rounded-lg text-center">
                <div className="text-sm text-gray-500">Weight</div>
                <div className="font-bold">{pokemon.weight / 10} kg</div>
              </div>
              <div className="bg-gray-100 p-3 rounded-lg text-center">
                <div className="text-sm text-gray-500">Abilities</div>
                <div className="font-bold">
                  {pokemon.abilities.map(a => formatPokemonName(a.ability.name)).join(', ')}
                </div>
              </div>
              <div className="bg-gray-100 p-3 rounded-lg text-center">
                <div className="text-sm text-gray-500">Base Exp</div>
                <div className="font-bold">{pokemon.base_experience}</div>
              </div>
            </div>
            
            {/* Toggle shiny button */}
            <button 
              className="mt-4 pokemon-button-secondary text-sm"
              onClick={() => setShowShiny(!showShiny)}
            >
              {showShiny ? 'Show Normal' : 'Show Shiny'}
            </button>
          </div>
        </div>
        
        {/* Description from species */}
        {species && (
          <div className="mt-6 bg-gray-100 p-4 rounded-lg">
            <h3 className="font-press-start text-sm mb-2">Pokédex Entry</h3>
            <p>
              {species.flavor_text_entries
                .filter(entry => entry.language.name === 'en')
                .slice(0, 1)
                .map(entry => entry.flavor_text.replace(/\f/g, ' '))
                .join(' ')}
            </p>
          </div>
        )}
      </motion.div>

      {/* Tab navigation */}
      <div className="flex border-b border-gray-300 mb-6">
        <button
          className={`py-2 px-4 font-press-start text-sm ${
            activeTab === 'stats'
              ? 'border-b-2 border-red-500 text-red-500'
              : 'text-gray-400 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('stats')}
        >
          Stats
        </button>
        <button
          className={`py-2 px-4 font-press-start text-sm ${
            activeTab === 'moves'
              ? 'border-b-2 border-red-500 text-red-500'
              : 'text-gray-400 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('moves')}
        >
          Moves
        </button>
        <button
          className={`py-2 px-4 font-press-start text-sm ${
            activeTab === 'evolution'
              ? 'border-b-2 border-red-500 text-red-500'
              : 'text-gray-400 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('evolution')}
        >
          Evolution
        </button>
      </div>

      {/* Tab content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="pixel-border bg-white rounded-xl p-6"
      >
        {activeTab === 'stats' && <PokemonStats pokemon={pokemon} />}
        {activeTab === 'moves' && <PokemonMoves pokemon={pokemon} />}
        {activeTab === 'evolution' && <PokemonEvolution evolutionChain={evolutionChain} />}
      </motion.div>
    </div>
  );
};

export default PokemonDetailPage;