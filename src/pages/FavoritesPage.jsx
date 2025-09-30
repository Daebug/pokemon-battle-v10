import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Trash2} from 'lucide-react';
import { useFavorites } from '../contexts/FavoritesContext';
import { formatPokemonId, formatPokemonName } from '../utils/pokemonUtils';

const FavoritesPage = () => {
  const { favorites, loading, error, removeFromFavorites } = useFavorites();
  const [search, setSearch] = useState('');

  // Filter favorites based on search
  const filteredFavorites = favorites.filter(pokemon => {
    const searchLower = search.toLowerCase();
    return (
      pokemon.name.toLowerCase().includes(searchLower) ||
      pokemon.id.toString().includes(searchLower) ||
      (pokemon.types && pokemon.types.some(type => 
        typeof type === 'string' 
          ? type.toLowerCase().includes(searchLower)
          : type.type.name.toLowerCase().includes(searchLower)
      ))
    );
  });

  // Handle search change
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  // Handle remove favorite
  const handleRemoveFavorite = async (e, pokemonId) => {
    e.preventDefault(); // Prevent navigating to the pokemon detail page
    await removeFromFavorites(pokemonId);
  };

  // Container variants for staggered animation
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  // Item variants for animation
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
    exit: { opacity: 0, scale: 0.8 }
  };

  // Render loading state
  if (loading) {
    return (
      <div className="text-center py-10">
        <div className="animate-spin h-16 w-16 border-4 border-red-500 border-t-transparent rounded-full mx-auto"></div>
        <p className="mt-4 font-pixel text-lg">Loading favorites...</p>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="text-center py-10">
        <p className="text-xl font-press-start text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-center mb-2">
          <Heart className="text-red-500 mr-2" size={28} />
          <h1 className="game-title text-center">Your Favorites</h1>
        </div>
        
        {/* Search input */}
        {favorites.length > 0 && (
          <div className="relative max-w-md mx-auto mb-6">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            </div>
            <input
              type="text"
              className="pokemon-input pl-10 w-full"
              placeholder="Search favorites..."
              value={search}
              onChange={handleSearchChange}
            />
          </div>
        )}
        
        {/* No favorites message */}
        {favorites.length === 0 ? (
          <motion.div 
            className="text-center py-10 pixel-border bg-white rounded-xl p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="text-xl font-pixel mb-6">You haven't added any favorites yet!</p>
            <Link to="/pokedex" className="pokemon-button-primary">
              Explore Pokédex
            </Link>
          </motion.div>
        ) : (
          <>
            {/* No results after search */}
            {filteredFavorites.length === 0 && (
              <div className="text-center py-6 pixel-border bg-white rounded-xl p-6">
                <p className="text-xl font-pixel mb-4">No Pokémon found matching your search.</p>
                <button
                  className="pokemon-button-secondary"
                  onClick={() => setSearch('')}
                >
                  Clear Search
                </button>
              </div>
            )}
            
            {/* Favorites grid */}
            <motion.div 
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
              variants={containerVariants}
              initial="hidden"
              animate="show"
            >
              {filteredFavorites.map((pokemon) => (
                <motion.div
                  key={pokemon.id}
                  variants={itemVariants}
                  exit="exit"
                  className="pokemon-card relative"
                  style={{
                    borderColor: pokemon.types && pokemon.types[0] ? 
                      (typeof pokemon.types[0] === 'string' ? 
                        getTypeColorSimple(pokemon.types[0]) : 
                        getTypeColorSimple(pokemon.types[0].type.name)) : 
                      '#A8A878' // Default to normal type color
                  }}
                >
                  <Link to={`/pokemon/${pokemon.id}`} className="block">
                    {/* Remove button */}
                    <button 
                      className="absolute top-2 right-2 p-2 rounded-full bg-red-100 text-red-500 hover:bg-red-200 z-10"
                      onClick={(e) => handleRemoveFavorite(e, pokemon.id)}
                      aria-label="Remove from favorites"
                    >
                      <Trash2 size={20} />
                    </button>
                    
                    {/* Pokemon ID */}
                    <div className="text-gray-500 font-press-start text-xs mb-2">
                      {formatPokemonId(pokemon.id)}
                    </div>
                    
                    {/* Pokemon image */}
                    <div className="relative flex justify-center items-center h-32">
                      <img
                        src={pokemon.sprite}
                        alt={pokemon.name}
                        className="h-28 w-28 object-contain z-10"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                        }}
                      />
                      
                      {/* Background circle */}
                      <div 
                        className="absolute h-24 w-24 rounded-full opacity-20 z-0"
                        style={{ 
                          backgroundColor: pokemon.types && pokemon.types[0] ? 
                            (typeof pokemon.types[0] === 'string' ? 
                              getTypeColorSimple(pokemon.types[0]) : 
                              getTypeColorSimple(pokemon.types[0].type.name)) : 
                            '#A8A878' // Default to normal type color
                        }}
                      ></div>
                    </div>
                    
                    {/* Pokemon name */}
                    <h3 className="font-press-start text-center text-lg mt-2 text-gray-800">
                      {formatPokemonName(pokemon.name)}
                    </h3>
                    
                    {/* Pokemon types */}
                    <div className="flex justify-center space-x-2 mt-2">
                      {pokemon.types && pokemon.types.map((typeInfo) => {
                        const typeName = typeof typeInfo === 'string' ? typeInfo : typeInfo.type.name;
                        return (
                          <span 
                            key={typeName}
                            className="px-2 py-1 rounded-full text-white text-xs uppercase font-semibold"
                            style={{ backgroundColor: getTypeColorSimple(typeName) }}
                          >
                            {typeName}
                          </span>
                        );
                      })}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </>
        )}
      </motion.div>
    </div>
  );
};

// Simple type color function for favorites (simplified from pokemonUtils)
const getTypeColorSimple = (type) => {
  const typeColors = {
    normal: '#A8A878',
    fire: '#F08030',
    water: '#6890F0',
    electric: '#F8D030',
    grass: '#78C850',
    ice: '#98D8D8',
    fighting: '#C03028',
    poison: '#A040A0',
    ground: '#E0C068',
    flying: '#A890F0',
    psychic: '#F85888',
    bug: '#A8B820',
    rock: '#B8A038',
    ghost: '#705898',
    dragon: '#7038F8',
    dark: '#705848',
    steel: '#B8B8D0',
    fairy: '#EE99AC',
  };
  
  return typeColors[type?.toLowerCase()] || '#888888';
};

export default FavoritesPage;