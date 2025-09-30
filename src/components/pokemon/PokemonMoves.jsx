import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { formatPokemonName, getTypeColor } from '../../utils/pokemonUtils';

const PokemonMoves = ({ pokemon }) => {
  const [moves, setMoves] = useState([]);
  const [filteredMoves, setFilteredMoves] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const movesPerPage = 10;

  useEffect(() => {
    const fetchMoveDetails = async () => {
      if (!pokemon || !pokemon.moves) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // Limit to first 30 moves for performance reasons
        const limitedMoves = pokemon.moves.slice(0, 30);
        
        // Fetch detailed information for each move
        const moveDetails = await Promise.all(
          limitedMoves.map(async (moveInfo) => {
            try {
              const response = await axios.get(moveInfo.move.url);
              return {
                ...response.data,
                learnMethod: moveInfo.version_group_details[0]?.move_learn_method.name,
                learnLevel: moveInfo.version_group_details[0]?.level_learned_at
              };
            } catch (error) {
              console.error(`Error fetching move details for ${moveInfo.move.name}:`, error);
              return {
                name: moveInfo.move.name,
                type: { name: 'unknown' },
                power: 'N/A',
                accuracy: 'N/A',
                pp: 'N/A',
                damage_class: { name: 'unknown' },
                learnMethod: moveInfo.version_group_details[0]?.move_learn_method.name,
                learnLevel: moveInfo.version_group_details[0]?.level_learned_at
              };
            }
          })
        );
        
        setMoves(moveDetails);
        setFilteredMoves(moveDetails);
        setError(null);
      } catch (error) {
        console.error('Error fetching move details:', error);
        setError('Failed to load move details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchMoveDetails();
  }, [pokemon]);

  // Filter moves based on search
  useEffect(() => {
    if (!moves.length) return;

    if (!search) {
      setFilteredMoves(moves);
      setCurrentPage(1);
      return;
    }

    const searchTerm = search.toLowerCase();
    const filtered = moves.filter(
      (move) =>
        move.name.toLowerCase().includes(searchTerm) ||
        move.type.name.toLowerCase().includes(searchTerm) ||
        (move.damage_class?.name || '').toLowerCase().includes(searchTerm)
    );

    setFilteredMoves(filtered);
    setCurrentPage(1);
  }, [search, moves]);

  // Handle search change
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  // Get current moves for pagination
  const indexOfLastMove = currentPage * movesPerPage;
  const indexOfFirstMove = indexOfLastMove - movesPerPage;
  const currentMoves = filteredMoves.slice(indexOfFirstMove, indexOfLastMove);
  const totalPages = Math.ceil(filteredMoves.length / movesPerPage);

  if (loading) {
    return (
      <div className="text-center py-6">
        <div className="animate-spin h-10 w-10 border-4 border-red-500 border-t-transparent rounded-full mx-auto"></div>
        <p className="mt-4">Loading moves...</p>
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

  if (!pokemon.moves || pokemon.moves.length === 0) {
    return (
      <div className="text-center py-6">
        <p>No moves available for this Pokémon.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-press-start text-lg mb-6">Moves</h2>
      
      {/* Search input */}
      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={20} className="text-gray-400" />
        </div>
        <input
          type="text"
          className="pokemon-input pl-10 w-full"
          placeholder="Search moves..."
          value={search}
          onChange={handleSearchChange}
        />
      </div>
      
      {/* Moves table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="text-left p-3 font-press-start text-sm">Name</th>
              <th className="text-left p-3 font-press-start text-sm">Type</th>
              <th className="text-left p-3 font-press-start text-sm">Power</th>
              <th className="text-left p-3 font-press-start text-sm">Accuracy</th>
              <th className="text-left p-3 font-press-start text-sm">PP</th>
              <th className="text-left p-3 font-press-start text-sm">Category</th>
            </tr>
          </thead>
          <tbody>
            {currentMoves.map((move, index) => (
              <motion.tr
                key={move.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                className="border-b border-gray-200 hover:bg-gray-50"
              >
                <td className="p-3 font-pixel">{formatPokemonName(move.name)}</td>
                <td className="p-3">
                  <span 
                    className="px-2 py-1 rounded-full text-white text-xs uppercase"
                    style={{ backgroundColor: getTypeColor(move.type.name) }}
                  >
                    {move.type.name}
                  </span>
                </td>
                <td className="p-3 font-mono">{move.power ?? 'N/A'}</td>
                <td className="p-3 font-mono">{move.accuracy ? `${move.accuracy}%` : 'N/A'}</td>
                <td className="p-3 font-mono">{move.pp}</td>
                <td className="p-3 capitalize">
                  {move.damage_class?.name.replace('-', ' ') || 'N/A'}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* No results message */}
      {filteredMoves.length === 0 && (
        <div className="text-center py-6">
          <p>No moves found matching your search.</p>
          <button
            className="mt-4 pokemon-button-secondary"
            onClick={() => setSearch('')}
          >
            Clear Search
          </button>
        </div>
      )}
      
      {/* Pagination */}
      {filteredMoves.length > movesPerPage && (
        <div className="flex justify-center mt-6 space-x-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded-lg ${
              currentPage === 1
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            Prev
          </button>
          
          <span className="px-3 py-1 bg-gray-100 rounded-lg">
            {currentPage} of {totalPages}
          </span>
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className={`px-3 py-1 rounded-lg ${
              currentPage === totalPages
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default PokemonMoves;