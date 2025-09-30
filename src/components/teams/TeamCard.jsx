import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Edit, Trash2, AlertCircle, Swords } from 'lucide-react';
import { useTeams } from '../../contexts/TeamsContext';
import { formatPokemonName } from '../../utils/pokemonUtils';

const TeamCard = ({ team, onEdit }) => {
  const { deleteExistingTeam } = useTeams();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Handle delete confirmation
  const handleDeleteClick = () => {
    setConfirmDelete(true);
  };

  // Cancel delete
  const handleCancelDelete = () => {
    setConfirmDelete(false);
  };

  // Confirm delete
  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      await deleteExistingTeam(team.id);
      // No need to handle UI here as the parent component will update via context
    } catch (error) {
      console.error('Error deleting team:', error);
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  // Animation variants
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.3 }
    },
    hover: {
      scale: 1.02,
      boxShadow: "0px 10px 20px rgba(0,0,0,0.1)",
      transition: { duration: 0.2 }
    }
  };

  return (
    <motion.div
      className="pixel-border bg-white rounded-xl overflow-hidden"
      variants={cardVariants}
      whileHover="hover"
    >
      {/* Team header */}
      <div className="bg-blue-500 text-white p-4">
        <div className="flex justify-between items-center">
          <h3 className="font-press-start text-lg truncate">{team.name}</h3>
          <div className="flex space-x-2">
            {/* Edit button */}
            <button
              onClick={onEdit}
              className="p-1 rounded-full bg-blue-400 hover:bg-blue-500 transition-colors"
              aria-label="Edit team"
              disabled={isDeleting}
            >
              <Edit size={18} />
            </button>
            
            {/* Delete button */}
            <button
              onClick={handleDeleteClick}
              className="p-1 rounded-full bg-blue-400 hover:bg-blue-500 transition-colors"
              aria-label="Delete team"
              disabled={isDeleting || confirmDelete}
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
        <div className="text-xs opacity-75 mt-1">
          Created: {formatDate(team.createdAt)}
          {team.updatedAt && team.updatedAt !== team.createdAt && (
            <> • Updated: {formatDate(team.updatedAt)}</>
          )}
        </div>
      </div>
      
      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="bg-red-100 p-4 flex items-start gap-3">
          <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
          <div className="space-y-2">
            <p className="text-red-700">Are you sure you want to delete this team?</p>
            <div className="flex space-x-2">
              <button
                onClick={handleConfirmDelete}
                className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition-colors"
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
              <button
                onClick={handleCancelDelete}
                className="bg-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-400 transition-colors"
                disabled={isDeleting}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Team Pokémon */}
      <div className="p-4">
        {team.pokemons.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No Pokémon in this team yet.</p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {team.pokemons.map((pokemon, index) => (
              <Link 
                key={`${pokemon.id}-${index}`}
                to={`/pokemon/${pokemon.id}`}
                className="flex flex-col items-center p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <img
                  src={pokemon.sprite}
                  alt={pokemon.name}
                  className="w-12 h-12 object-contain"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                  }}
                />
                <span className="text-xs text-center mt-1 truncate w-full">
                  {formatPokemonName(pokemon.name)}
                </span>
              </Link>
            ))}
            
            {/* Empty slots */}
            {Array.from({ length: Math.max(0, 6 - team.pokemons.length) }).map((_, index) => (
              <div
                key={`empty-${index}`}
                className="flex flex-col items-center p-2 rounded-lg bg-gray-100"
              >
                <div className="w-12 h-12 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center">
                  <span className="text-gray-400 text-xs">Empty</span>
                </div>
                <span className="text-xs text-gray-400 mt-1">Slot {team.pokemons.length + index + 1}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Team actions */}
      <div className="border-t border-gray-200 p-4 flex justify-between">
        <div>
          <span className="text-sm text-gray-500 mr-2">Size:</span>
          <span className="font-semibold">{team.pokemons.length}/6</span>
        </div>
        <Link
          to={{
            pathname: "/battle",
            search: `?team=${team.id}`
          }}
          className="flex items-center text-red-500 hover:text-red-700 transition-colors font-semibold"
        >
          <Swords size={16} className="mr-1" />
          Battle with this team
        </Link>
      </div>
    </motion.div>
  );
};

export default TeamCard;