import { motion } from 'framer-motion';
import { formatStatName, getStatColor, calculateStatPercentage } from '../../utils/pokemonUtils';

const PokemonStats = ({ pokemon }) => {
  if (!pokemon || !pokemon.stats) {
    return <div>No stats available</div>;
  }

  // Sort stats to maintain consistent order
  const orderedStats = [
    'hp',
    'attack',
    'defense',
    'special-attack',
    'special-defense',
    'speed'
  ];

  // Animation variants
  const barVariants = {
    hidden: { width: 0 },
    visible: (width) => ({
      width: `${width}%`,
      transition: { 
        duration: 1,
        ease: "easeOut"
      }
    })
  };

  // Calculate total stats
  const totalStats = pokemon.stats.reduce((total, stat) => total + stat.base_stat, 0);

  return (
    <div>
      <h2 className="font-press-start text-lg mb-6">Base Stats</h2>
      
      <div className="space-y-4">
        {/* Individual Stats */}
        {orderedStats.map(statName => {
          const statData = pokemon.stats.find(s => s.stat.name === statName);
          if (!statData) return null;
          
          const statValue = statData.base_stat;
          const percentage = calculateStatPercentage(statValue);
          const statColor = getStatColor(statValue);
          
          return (
            <div key={statName} className="space-y-1">
              <div className="flex justify-between">
                <span className="font-press-start text-sm">{formatStatName(statName)}</span>
                <span className="font-mono font-bold">{statValue}</span>
              </div>
              <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  className={`h-full ${statColor}`}
                  variants={barVariants}
                  initial="hidden"
                  animate="visible"
                  custom={percentage}
                ></motion.div>
              </div>
            </div>
          );
        })}
        
        {/* Total Stats */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="flex justify-between">
            <span className="font-press-start text-sm">Total</span>
            <span className="font-mono font-bold">{totalStats}</span>
          </div>
          <div className="h-4 bg-gray-200 rounded-full overflow-hidden mt-1">
            <motion.div
              className="h-full bg-purple-500"
              variants={barVariants}
              initial="hidden"
              animate="visible"
              custom={Math.min(100, Math.round((totalStats / 600) * 100))}
            ></motion.div>
          </div>
        </div>
      </div>
      
      {/* Stat rating description */}
      <div className="mt-8 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="bg-red-500 text-white p-1 rounded">0-50: Low</div>
        <div className="bg-yellow-500 text-white p-1 rounded">51-80: Medium</div>
        <div className="bg-green-500 text-white p-1 rounded">81-120: High</div>
        <div className="bg-blue-500 text-white p-1 rounded col-span-3">120+: Exceptional</div>
      </div>
    </div>
  );
};

export default PokemonStats;