import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { fetchPokemonDetail } from '../../services/api';
import { formatPokemonName, parseEvolutionChain } from '../../utils/pokemonUtils';

const PokemonEvolution = ({ evolutionChain }) => {
  const [evolutionData, setEvolutionData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvolutions = async () => {
      if (!evolutionChain) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // Parse the evolution chain to extract basic data
        const evoChain = parseEvolutionChain(evolutionChain);
        
        // Fetch detailed information for each pokemon in the chain
        const detailedEvolutions = await Promise.all(
          evoChain.map(async (evolution) => {
            try {
              const pokemonDetail = await fetchPokemonDetail(evolution.id);
              return {
                ...evolution,
                detail: pokemonDetail
              };
            } catch (error) {
              console.error(`Error fetching evolution details for ${evolution.name}:`, error);
              return evolution; // Return basic data if detail fetch fails
            }
          })
        );
        
        setEvolutionData(detailedEvolutions);
        setError(null);
      } catch (error) {
        console.error('Error fetching evolution details:', error);
        setError('Failed to load evolution chain. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvolutions();
  }, [evolutionChain]);

  // Function to get evolution requirement text
  const getEvolutionRequirement = (evolution, index) => {
    if (index === 0) return null; // First pokemon has no evolution requirement
    
    if (evolution.min_level) {
      return `Level ${evolution.min_level}`;
    } else if (evolution.min_happiness) {
      return `Happiness ${evolution.min_happiness}${evolution.time_of_day ? ` (${evolution.time_of_day})` : ''}`;
    } else if (evolution.trigger === 'use-item' && evolution.item) {
      return `Use ${formatPokemonName(evolution.item)}`;
    } else if (evolution.known_move) {
      return `Learn ${formatPokemonName(evolution.known_move)}`;
    } else if (evolution.held_item) {
      return `Hold ${formatPokemonName(evolution.held_item)}`;
    } else if (evolution.trigger === 'trade') {
      return evolution.held_item ? `Trade with ${formatPokemonName(evolution.held_item)}` : 'Trade';
    } else if (evolution.trigger === 'level-up' && evolution.time_of_day) {
      return `Level up during ${evolution.time_of_day}`;
    } else {
      return 'Special condition';
    }
  };

  if (loading) {
    return (
      <div className="text-center py-6">
        <div className="animate-spin h-10 w-10 border-4 border-red-500 border-t-transparent rounded-full mx-auto"></div>
        <p className="mt-4">Loading evolution chain...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-6">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  if (!evolutionChain || evolutionData.length === 0) {
    return (
      <div className="text-center py-6">
        <p>No evolution data available for this Pokémon.</p>
      </div>
    );
  }

  // If there's only one pokemon in the chain, it doesn't evolve
  if (evolutionData.length === 1) {
    return (
      <div className="text-center py-6">
        <p>This Pokémon does not evolve.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-press-start text-lg mb-6">Evolution Chain</h2>
      
      <div className="flex flex-col md:flex-row items-center justify-center md:space-x-4 space-y-6 md:space-y-0">
        {evolutionData.map((evolution, index) => (
          <div key={evolution.id} className="flex flex-col md:flex-row items-center">
            {/* Pokemon card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.2, duration: 0.5 }}
              className="pixel-border p-4 rounded-xl bg-white w-44 flex flex-col items-center"
            >
              <Link to={`/pokemon/${evolution.id}`} className="block text-center">
                {evolution.detail ? (
                  <img
                    src={evolution.detail.sprites.other['official-artwork'].front_default || evolution.detail.sprites.front_default}
                    alt={evolution.name}
                    className="h-24 w-24 object-contain mx-auto"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                    }}
                  />
                ) : (
                  <div className="h-24 w-24 bg-gray-200 rounded-full mx-auto animate-pulse"></div>
                )}
                <div className="mt-2 text-gray-500 text-xs">#{evolution.id}</div>
                <div className="font-press-start text-sm mt-1">{formatPokemonName(evolution.name)}</div>
                
                {/* Types */}
                {evolution.detail && (
                  <div className="flex justify-center space-x-1 mt-2">
                    {evolution.detail.types.map((typeInfo) => (
                      <span 
                        key={typeInfo.type.name}
                        className={`px-2 py-0.5 rounded-full text-white text-xs uppercase type-${typeInfo.type.name}`}
                      >
                        {typeInfo.type.name}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            </motion.div>
            
            {/* Evolution arrow and requirement */}
            {index < evolutionData.length - 1 && (
              <div className="flex flex-col items-center md:flex-row md:ml-4 md:mr-4">
                <div className="h-12 w-0.5 bg-gray-300 md:hidden"></div>
                <div className="my-2 md:my-0 md:mx-2">
                  <ChevronRight size={24} className="text-gray-400 hidden md:block" />
                </div>
                <div className="text-center text-sm bg-gray-100 px-2 py-1 rounded">
                  {getEvolutionRequirement(evolutionData[index + 1], index + 1)}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      
      {/* Evolution note */}
      <div className="mt-8 bg-gray-100 p-4 rounded-lg text-sm">
        <p className="font-pixel">
          Note: Some Pokémon may have additional evolution methods or special conditions not displayed here.
          For more detailed information, please check official Pokémon resources.
        </p>
      </div>
    </div>
  );
};

export default PokemonEvolution;