import { motion } from 'framer-motion';
import PokemonCard from './PokemonCard';

const Pokedex = ({ pokemons, loading, error }) => {
  // If loading, display a loading skeleton
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-6">
        {Array.from({ length: 8 }).map((_, index) => (
          <div 
            key={index} 
            className="pokemon-card animate-pulse bg-gray-200 h-60"
          >
            <div className="h-32 w-32 bg-gray-300 rounded-full mx-auto"></div>
            <div className="h-4 bg-gray-300 rounded mt-4 w-1/2 mx-auto"></div>
            <div className="h-4 bg-gray-300 rounded mt-2 w-2/3 mx-auto"></div>
          </div>
        ))}
      </div>
    );
  }

  // If error, display error message
  if (error) {
    return (
      <div className="text-center py-10">
        <p className="text-xl font-press-start text-red-500">{error}</p>
        <p className="mt-4">Please try refreshing the page or come back later.</p>
      </div>
    );
  }

  // If no pokemons, display empty message
  if (!pokemons || pokemons.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-xl font-pixel">No Pokémon found.</p>
      </div>
    );
  }

  // Container variant for staggered children animation
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <motion.div 
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-6"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {pokemons.map((pokemon) => (
        <PokemonCard key={pokemon.id} pokemon={pokemon} />
      ))}
    </motion.div>
  );
};

export default Pokedex;