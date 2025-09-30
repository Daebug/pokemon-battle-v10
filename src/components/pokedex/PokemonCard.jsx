import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useFavorites } from '../../contexts/FavoritesContext';
import { formatPokemonId, formatPokemonName, getTypeColor } from '../../utils/pokemonUtils';

/**
 * A reusable Pokemon card component that displays information about a Pokemon
 * @param {Object} props - Component props
 * @param {Object} props.pokemon - Pokemon data
 * @param {boolean} props.compact - Whether to display the card in compact mode (default: false)
 * @param {boolean} props.interactive - Whether the card is interactive (clickable) (default: true)
 * @param {string} props.className - Additional CSS classes
 */
const PokemonCard = ({ pokemon, compact = false, interactive = true, className = '' }) => {
  const [isHovered, setIsHovered] = useState(false);
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();
  const [isFavoriteState, setIsFavoriteState] = useState(isFavorite(pokemon.id));

  // Format Pokemon ID
  const formattedId = formatPokemonId(pokemon.id);
  
  // Format Pokemon Name
  const formattedName = formatPokemonName(pokemon.name);
  
  // Get Pokemon sprite or artwork
  const pokemonImage = pokemon.sprites?.other?.['official-artwork']?.front_default || 
                       pokemon.sprites?.front_default ||
                       pokemon.sprite;
  
  // Get primary type
  const primaryType = pokemon.types?.[0]?.type?.name || 
                     (typeof pokemon.types?.[0] === 'string' ? pokemon.types[0] : 'normal');
  
  // Handle favorite button click
  const handleFavoriteClick = async (e) => {
    e.preventDefault(); // Prevent navigating to the pokemon detail page
    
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
  
  // Card animation variants
  const cardVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    show: { 
      opacity: 1, 
      scale: 1,
      transition: { 
        duration: 0.3 
      }
    },
    hover: {
      scale: 1.05,
      boxShadow: "0px 10px 20px rgba(0,0,0,0.15)",
      transition: { 
        duration: 0.2 
      }
    }
  };

  // Card content
  const cardContent = (
    <>
      {/* Favorite button */}
      {!compact && (
        <button 
          className={`absolute top-2 right-2 p-2 rounded-full z-10 transition-colors ${
            isFavoriteState ? 'text-red-500 bg-red-100' : 'text-gray-400 bg-gray-100 hover:text-red-500'
          }`}
          onClick={handleFavoriteClick}
          aria-label={isFavoriteState ? "Remove from favorites" : "Add to favorites"}
        >
          <Heart size={18} fill={isFavoriteState ? "#EF4444" : "none"} />
        </button>
      )}
      
      {/* Pokemon ID */}
      <div className="text-gray-500 font-press-start text-xs mb-1">
        {formattedId}
      </div>
      
      {/* Pokemon image */}
      <div className="relative flex justify-center items-center h-24 md:h-32">
        <motion.img
          src={pokemonImage}
          alt={pokemon.name}
          className="h-20 w-20 md:h-28 md:w-28 object-contain z-10"
          initial={{ y: 0 }}
          animate={{ 
            y: isHovered && interactive ? [-5, 5, -5] : 0 
          }}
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
          className="absolute h-16 w-16 md:h-24 md:w-24 rounded-full opacity-20 z-0"
          style={{ backgroundColor: getTypeColor(primaryType) }}
        ></div>
      </div>
      
      {/* Pokemon name */}
      <h3 className="font-press-start text-center text-sm md:text-lg mt-2 text-gray-800 truncate px-2">
        {formattedName}
      </h3>
      
      {/* Pokemon types */}
      <div className="flex justify-center flex-wrap gap-1 mt-2">
        {pokemon.types && pokemon.types.map((typeInfo, index) => {
          const typeName = typeof typeInfo === 'string' 
                         ? typeInfo 
                         : typeInfo.type?.name || 'normal';
          return (
            <span 
              key={`${typeName}-${index}`}
              className="px-2 py-1 rounded-full text-white text-xs uppercase font-semibold"
              style={{ backgroundColor: getTypeColor(typeName) }}
            >
              {typeName}
            </span>
          );
        })}
      </div>
    </>
  );

  // If compact, render a simpler version
  if (compact) {
    return (
      <div 
        className={`p-2 rounded-lg bg-white hover:bg-gray-50 ${className}`}
        style={{ borderColor: getTypeColor(primaryType) }}
      >
        {cardContent}
      </div>
    );
  }

  // If not interactive, render as a div
  if (!interactive) {
    return (
      <motion.div
        className={`pokemon-card relative overflow-hidden ${className}`}
        style={{ borderColor: getTypeColor(primaryType) }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {cardContent}
      </motion.div>
    );
  }

  // Otherwise, render as a link
  return (
    <motion.div
      variants={cardVariants}
      whileHover="hover"
      className={`pokemon-card relative overflow-hidden ${className}`}
      style={{ borderColor: getTypeColor(primaryType) }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/pokemon/${pokemon.id}`} className="block">
        {cardContent}
      </Link>
    </motion.div>
  );
};

export default PokemonCard;