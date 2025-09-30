import { motion } from 'framer-motion';
import { formatPokemonName, getTypeColor } from '../../utils/pokemonUtils';
import { useSettings } from '../../contexts/SettingsContext';
import soundService from '../../services/soundService';

const BattleControls = ({ isTurn, moves = [], onMoveSelect }) => {
  const { settings } = useSettings();
  // Placeholder moves if none provided
  const availableMoves = moves.length > 0 ? moves : [
    { name: 'tackle', type: 'normal', power: 40, accuracy: 100 },
    { name: 'scratch', type: 'normal', power: 40, accuracy: 100 },
    { name: 'growl', type: 'normal', power: 0, accuracy: 100 },
    { name: 'tail-whip', type: 'normal', power: 0, accuracy: 100 }
  ];

  // Format move power for display
  const formatPower = (power) => {
    if (!power || power === 0) return '-';
    return power;
  };

  // Format move accuracy for display
  const formatAccuracy = (accuracy) => {
    if (!accuracy) return '-';
    return `${accuracy}%`;
  };

  // Get move type name safely
  const getMoveTypeName = (type) => {
    if (typeof type === 'string') {
      return type;
    } else if (type && type.name) {
      return type.name;
    }
    return 'normal'; // Default to normal type
  };

  // Get color based on move type
  const getMoveTypeColor = (type) => {
    const typeName = getMoveTypeName(type);
    return getTypeColor(typeName);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div>
      {isTurn ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="space-y-2"
        >
          <div className="font-press-start text-sm mb-2">Choose a move:</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {availableMoves.map((move, index) => {
              // Ensure move has all required properties
              const safeMoveType = move.type || 'normal';
              const moveTypeName = getMoveTypeName(safeMoveType);
              
              return (
                <motion.button
                  key={index}
                  variants={itemVariants}
                  onClick={() => {
                    // Play type-specific attack sound
                    if (settings.soundEnabled) {
                      const soundEffect = soundService.getAttackSoundByType(moveTypeName);
                      soundService.playSound(soundEffect);
                    }
                    onMoveSelect(move);
                  }}
                  className="pixel-border bg-white hover:bg-gray-50 transition-colors p-2 rounded-lg text-left group"
                  style={{
                    borderColor: getMoveTypeColor(safeMoveType)
                  }}
                >
                  <div className="flex justify-between items-center">
                    <div className="font-pixel text-base">
                      {formatPokemonName(move.name || 'move')}
                    </div>
                    <div 
                      className="px-2 py-0.5 rounded-full text-white text-xs uppercase"
                      style={{ backgroundColor: getMoveTypeColor(safeMoveType) }}
                    >
                      {moveTypeName}
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <div>Power: {formatPower(move.power)}</div>
                    <div>Accuracy: {formatAccuracy(move.accuracy)}</div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      ) : (
        <div className="bg-gray-100 rounded-lg p-4 text-center h-full flex items-center justify-center">
          <div>
            <p className="font-press-start text-lg mb-2">Opponent's Turn</p>
            <div className="animate-pulse">Waiting...</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BattleControls;