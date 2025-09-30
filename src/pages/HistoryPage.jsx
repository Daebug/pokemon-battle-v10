import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { History as HistoryIcon, Calendar, Search, ChevronDown, ChevronUp, X } from 'lucide-react';
import { useBattle } from '../contexts/BattleContext';
import { formatPokemonName } from '../utils/pokemonUtils';

const HistoryPage = () => {
  const { battleHistory, loading, error } = useBattle();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'single', 'team'
  const [expandedRecord, setExpandedRecord] = useState(null);
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc', 'desc'

  // Filter battle history based on search and filter
  const filteredHistory = battleHistory
    .filter(record => {
      // Filter by battle type
      if (filter !== 'all' && record.type !== filter) {
        return false;
      }

      // Filter by search term
      if (search) {
        const searchLower = search.toLowerCase();
        
        // For single battles
        if (record.type === 'single') {
          if (
            record.playerPokemon.name.toLowerCase().includes(searchLower) ||
            record.aiPokemon.name.toLowerCase().includes(searchLower) ||
            record.log.some(log => log.toLowerCase().includes(searchLower))
          ) {
            return true;
          }
        } 
        // For team battles
        else if (record.type === 'team') {
          if (
            record.playerTeam.some(pokemon => 
              pokemon.name.toLowerCase().includes(searchLower)
            ) ||
            record.aiTeam.some(pokemon => 
              pokemon.name.toLowerCase().includes(searchLower)
            ) ||
            record.log.some(log => log.toLowerCase().includes(searchLower))
          ) {
            return true;
          }
        }
        
        return false;
      }
      
      return true;
    });

  // Sort history records
  const sortedHistory = [...filteredHistory].sort((a, b) => {
    const dateA = new Date(a.timestamp);
    const dateB = new Date(b.timestamp);
    
    return sortOrder === 'asc'
      ? dateA - dateB
      : dateB - dateA;
  });

  // Handle search change
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  // Handle filter change
  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
  };

  // Handle sort order change
  const handleSortOrderChange = () => {
    setSortOrder(prevOrder => prevOrder === 'asc' ? 'desc' : 'asc');
  };

  // Handle expand/collapse record
  const toggleExpandRecord = (id) => {
    setExpandedRecord(expandedRecord === id ? null : id);
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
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
    hidden: { opacity: 0, y: 20 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.3 }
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
        <HistoryIcon className="text-purple-500 mr-2" size={28} />
        <h1 className="game-title text-center">Battle History</h1>
      </div>
      
      {/* Filters and search */}
      <div className="bg-white rounded-xl pixel-border p-4">
        <div className="flex flex-col md:flex-row justify-between gap-4">
          {/* Type filter */}
          <div className="flex items-center space-x-2">
            <span className="text-sm font-press-start">Filter:</span>
            <div className="flex space-x-2">
              <button
                onClick={() => handleFilterChange('all')}
                className={`px-3 py-1 rounded-lg ${
                  filter === 'all'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 hover:bg-gray-300'
                }`}
              >
                All
              </button>
              <button
                onClick={() => handleFilterChange('single')}
                className={`px-3 py-1 rounded-lg ${
                  filter === 'single'
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-200 hover:bg-gray-300'
                }`}
              >
                Single
              </button>
              <button
                onClick={() => handleFilterChange('team')}
                className={`px-3 py-1 rounded-lg ${
                  filter === 'team'
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 hover:bg-gray-300'
                }`}
              >
                Team
              </button>
            </div>
          </div>
          
          {/* Sort order */}
          <button
            onClick={handleSortOrderChange}
            className="flex items-center space-x-1 px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded-lg"
          >
            <Calendar size={16} />
            <span>Date</span>
            {sortOrder === 'desc' ? (
              <ChevronDown size={16} />
            ) : (
              <ChevronUp size={16} />
            )}
          </button>
          
          {/* Search */}
          <div className="relative flex-grow max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            </div>
            <input
              type="text"
              className="pokemon-input pl-10 w-full"
              placeholder="Search battles..."
              value={search}
              onChange={handleSearchChange}
            />
            {search && (
              <button
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={16} className="text-gray-400 hover:text-gray-600" />
              </button>
            )}
          </div>
        </div>
        
        {/* Active filters display */}
        {(search || filter !== 'all') && (
          <div className="mt-4 flex items-center flex-wrap gap-2">
            <span className="text-xs text-gray-500">Active filters:</span>
            {search && (
              <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full flex items-center">
                Search: {search}
                <button
                  onClick={() => setSearch('')}
                  className="ml-1 text-gray-500 hover:text-gray-700"
                >
                  <X size={12} />
                </button>
              </span>
            )}
            {filter !== 'all' && (
              <span className={`text-white text-xs px-2 py-1 rounded-full flex items-center ${
                filter === 'single' ? 'bg-red-500' : 'bg-green-500'
              }`}>
                Type: {filter === 'single' ? 'Single Battle' : 'Team Battle'}
                <button
                  onClick={() => handleFilterChange('all')}
                  className="ml-1 text-white hover:text-gray-200"
                >
                  <X size={12} />
                </button>
              </span>
            )}
          </div>
        )}
      </div>
      
      {/* Loading state */}
      {loading ? (
        <div className="text-center py-10">
          <div className="animate-spin h-16 w-16 border-4 border-purple-text-purple-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="mt-4 font-pixel text-lg">Loading battle history...</p>
        </div>
      ) : error ? (
        <div className="text-center py-10">
          <p className="text-xl font-press-start text-red-500">{error}</p>
        </div>
      ) : sortedHistory.length === 0 ? (
        <motion.div 
          className="text-center py-10 pixel-border bg-white rounded-xl p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {battleHistory.length === 0 ? (
            <>
              <p className="text-xl font-pixel mb-6">You haven't had any battles yet!</p>
              <Link to="/battle" className="pokemon-button-primary">
                Start Your First Battle
              </Link>
            </>
          ) : (
            <>
              <p className="text-xl font-pixel mb-6">No battles found matching your search criteria.</p>
              <button
                className="pokemon-button-secondary"
                onClick={() => {
                  setSearch('');
                  setFilter('all');
                }}
              >
                Clear Filters
              </button>
            </>
          )}
        </motion.div>
      ) : (
        <motion.div
          className="space-y-4"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {sortedHistory.map((record) => (
            <motion.div
              key={record.id}
              variants={itemVariants}
              className="pixel-border bg-white rounded-xl overflow-hidden"
            >
              {/* Header */}
              <div 
                className={`p-4 ${
                  record.type === 'single' ? 'bg-red-500' : 'bg-green-500'
                } text-white`}
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-press-start text-sm">
                    {record.type === 'single' ? 'Single Battle' : 'Team Battle'}
                  </h3>
                  <div className="text-xs flex items-center">
                    <Calendar size={14} className="mr-1" />
                    {formatDate(record.timestamp)}
                  </div>
                </div>
              </div>
              
              {/* Battle summary */}
              <div className="p-4">
                {record.type === 'single' ? (
                  <div className="flex justify-center items-center space-x-4 md:space-x-8">
                    <div className="text-center">
                      <img
                        src={record.playerPokemon.sprite}
                        alt={record.playerPokemon.name}
                        className={`w-16 h-16 object-contain mx-auto ${
                          record.winner === 'player' ? '' : 'opacity-50 grayscale'
                        }`}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                        }}
                      />
                      <div className="text-sm font-semibold mt-1">
                        {formatPokemonName(record.playerPokemon.name)}
                      </div>
                      <div className="text-xs mt-1">
                        {record.winner === 'player' ? (
                          <span className="text-green-500 font-bold">WINNER</span>
                        ) : (
                          <span className="text-red-500">Defeated</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-2xl font-press-start">VS</div>
                    
                    <div className="text-center">
                      <img
                        src={record.aiPokemon.sprite}
                        alt={record.aiPokemon.name}
                        className={`w-16 h-16 object-contain mx-auto ${
                          record.winner === 'ai' ? '' : 'opacity-50 grayscale'
                        }`}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                        }}
                      />
                      <div className="text-sm font-semibold mt-1">
                        {formatPokemonName(record.aiPokemon.name)}
                      </div>
                      <div className="text-xs mt-1">
                        {record.winner === 'ai' ? (
                          <span className="text-green-500 font-bold">WINNER</span>
                        ) : (
                          <span className="text-red-500">Defeated</span>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col md:flex-row justify-center items-center space-y-4 md:space-y-0 md:space-x-8">
                    <div className="text-center">
                      <h4 className="font-press-start text-sm mb-2">Your Team</h4>
                      <div className="flex justify-center flex-wrap gap-2">
                        {record.playerTeam.map((pokemon, index) => (
                          <div key={`player-${index}`} className="relative">
                            <img
                              src={pokemon.sprite}
                              alt={pokemon.name}
                              className={`w-12 h-12 object-contain ${
                                record.winner === 'player' ? '' : 'opacity-60 grayscale'
                              }`}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                              }}
                            />
                            <div className="text-xs mt-1 truncate w-12 text-center">
                              {formatPokemonName(pokemon.name).split(' ')[0]}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="text-xs mt-2">
                        {record.winner === 'player' ? (
                          <span className="text-green-500 font-bold">WINNER</span>
                        ) : (
                          <span className="text-red-500">Defeated</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-xl font-press-start">VS</div>
                    
                    <div className="text-center">
                      <h4 className="font-press-start text-sm mb-2">Opponent Team</h4>
                      <div className="flex justify-center flex-wrap gap-2">
                        {record.aiTeam.map((pokemon, index) => (
                          <div key={`ai-${index}`} className="relative">
                            <img
                              src={pokemon.sprite}
                              alt={pokemon.name}
                              className={`w-12 h-12 object-contain ${
                                record.winner === 'ai' ? '' : 'opacity-60 grayscale'
                              }`}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                              }}
                            />
                            <div className="text-xs mt-1 truncate w-12 text-center">
                              {formatPokemonName(pokemon.name).split(' ')[0]}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="text-xs mt-2">
                        {record.winner === 'ai' ? (
                          <span className="text-green-500 font-bold">WINNER</span>
                        ) : (
                          <span className="text-red-500">Defeated</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Toggle details button */}
              <div className="border-t border-gray-200 p-3 flex justify-center">
                <button
                  onClick={() => toggleExpandRecord(record.id)}
                  className="flex items-center text-gray-600 hover:text-gray-800"
                >
                  {expandedRecord === record.id ? (
                    <>
                      <ChevronUp size={16} className="mr-1" />
                      Hide Details
                    </>
                  ) : (
                    <>
                      <ChevronDown size={16} className="mr-1" />
                      Show Details
                    </>
                  )}
                </button>
              </div>
              
              {/* Battle log details */}
              <AnimatePresence>
                {expandedRecord === record.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden border-t border-gray-200"
                  >
                    <div className="p-4 bg-gray-50">
                      <h4 className="font-press-start text-sm mb-2">Battle Log</h4>
                      <div className="bg-white rounded-lg border border-gray-200 p-3 max-h-60 overflow-y-auto">
                        <ul className="space-y-1 text-sm">
                          {record.log.map((entry, index) => (
                            <li 
                              key={index} 
                              className={`pb-1 ${
                                index < record.log.length - 1 ? 'border-b border-gray-100' : ''
                              }`}
                            >
                              {entry}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
          
          {/* Total count */}
          <div className="text-center text-sm text-gray-500">
            Showing {sortedHistory.length} of {battleHistory.length} battles
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default HistoryPage;