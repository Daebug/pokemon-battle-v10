import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Search, Plus, Trash2 } from 'lucide-react';
import { useTeams } from '../../contexts/TeamsContext';
import { fetchPokemons, fetchPokemonDetail } from '../../services/api';
import { formatPokemonId, formatPokemonName, getTypeColor } from '../../utils/pokemonUtils';
import ResponsiveModal from '../ui/ResponsiveModal';

const TeamCreator = ({ onComplete, editTeam = null }) => {
  const { createNewTeam, updateExistingTeam } = useTeams();
  const [teamName, setTeamName] = useState(editTeam?.name || '');
  const [selectedPokemons, setSelectedPokemons] = useState(editTeam?.pokemons || []);
  const [availablePokemons, setAvailablePokemons] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pokemonsPerPage = 20;

  // Check if we are in edit mode
  const isEditMode = !!editTeam;

  // Fetch available Pokémon
  useEffect(() => {
    const fetchAvailablePokemon = async () => {
      try {
        setLoading(true);
        const response = await fetchPokemons(pokemonsPerPage, (currentPage - 1) * pokemonsPerPage);
        const results = response.results;
        
        // Fetch detailed information for each pokemon
        const detailedPokemons = await Promise.all(
          results.map(async (pokemon) => {
            const pokemonDetail = await fetchPokemonDetail(pokemon.name);
            return pokemonDetail;
          })
        );
        
        setAvailablePokemons(detailedPokemons);
        setSearchResults(detailedPokemons);
        setError(null);
      } catch (error) {
        console.error('Error fetching pokemons:', error);
        setError('Failed to load Pokémon data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchAvailablePokemon();
  }, [currentPage]);

  // Handle search
  useEffect(() => {
    if (!search.trim()) {
      setSearchResults(availablePokemons);
      return;
    }

    const searchLower = search.toLowerCase();
    const filtered = availablePokemons.filter(
      (pokemon) =>
        pokemon.name.toLowerCase().includes(searchLower) ||
        pokemon.id.toString().includes(searchLower) ||
        pokemon.types.some((t) => t.type.name.toLowerCase().includes(searchLower))
    );

    setSearchResults(filtered);
  }, [search, availablePokemons]);

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  // Handle page change
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  // Add pokemon to team
  const handleAddPokemon = (pokemon) => {
    if (selectedPokemons.length >= 6) {
      setError('Team can have a maximum of 6 Pokémon');
      return;
    }

    // Check if pokemon is already in team
    if (selectedPokemons.some(p => p.id === pokemon.id)) {
      setError(`${formatPokemonName(pokemon.name)} is already in your team`);
      return;
    }

    // Prepare the pokemon data
    const simplifiedPokemon = {
      id: pokemon.id,
      name: pokemon.name,
      types: pokemon.types.map(t => t.type.name),
      sprite: pokemon.sprites.front_default || pokemon.sprites.other['official-artwork'].front_default,
      stats: {}
    };

    // Add stats
    pokemon.stats.forEach(stat => {
      simplifiedPokemon.stats[stat.stat.name] = stat.base_stat;
    });

    setSelectedPokemons([...selectedPokemons, simplifiedPokemon]);
    setError(null);
  };

  // Remove pokemon from team
  const handleRemovePokemon = (index) => {
    const updatedPokemons = [...selectedPokemons];
    updatedPokemons.splice(index, 1);
    setSelectedPokemons(updatedPokemons);
  };

  // Save team
  const handleSaveTeam = async () => {
    // Validate team name
    if (!teamName.trim()) {
      setError('Please enter a team name');
      return;
    }

    // Validate team size
    if (selectedPokemons.length === 0) {
      setError('Please add at least one Pokémon to your team');
      return;
    }

    try {
      setSaving(true);
      
      const teamData = {
        name: teamName,
        pokemons: selectedPokemons
      };
      
      if (isEditMode) {
        await updateExistingTeam(editTeam.id, teamData);
      } else {
        await createNewTeam(teamData);
      }
      
      onComplete();
    } catch (error) {
      console.error('Error saving team:', error);
      setError(error.message || 'Failed to save team. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // Main content for the modal
  const modalContent = (
    <>
      {/* Team name input */}
      <div className="p-4 border-b border-gray-200">
        <label className="block font-press-start text-sm mb-2">Team Name</label>
        <input
          type="text"
          className="pokemon-input w-full"
          placeholder="Enter team name..."
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          maxLength={20}
        />
      </div>
      
      {/* Selected Pokémon */}
      <div className="p-4 border-b border-gray-200">
        <h3 className="font-press-start text-sm mb-2">Selected Pokémon ({selectedPokemons.length}/6)</h3>
        
        {selectedPokemons.length === 0 ? (
          <div className="text-center py-4 bg-gray-100 rounded-lg">
            <p className="text-gray-500">No Pokémon selected yet.</p>
            <p className="text-sm text-gray-400 mt-1">Add up to 6 Pokémon to your team.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {selectedPokemons.map((pokemon, index) => (
              <div
                key={`selected-${pokemon.id}-${index}`}
                className="bg-gray-100 rounded-lg p-2 relative"
              >
                <button
                  onClick={() => handleRemovePokemon(index)}
                  className="absolute top-1 right-1 p-1 bg-red-100 text-red-500 rounded-full hover:bg-red-200"
                  aria-label={`Remove ${pokemon.name}`}
                >
                  <Trash2 size={14} />
                </button>
                <div className="flex flex-col items-center">
                  <img
                    src={pokemon.sprite}
                    alt={pokemon.name}
                    className="w-16 h-16 object-contain"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                    }}
                  />
                  <span className="text-xs text-center mt-1 font-semibold">
                    {formatPokemonName(pokemon.name)}
                  </span>
                  <div className="flex flex-wrap justify-center gap-1 mt-1">
                    {pokemon.types && pokemon.types.map((type) => (
                      <span
                        key={type}
                        className="px-1 py-0.5 rounded text-white text-xxs uppercase"
                        style={{ 
                          backgroundColor: getTypeColor(typeof type === 'string' ? type : type.name),
                          fontSize: '0.65rem'
                        }}
                      >
                        {typeof type === 'string' ? type : type.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Available Pokémon */}
      <div className="p-4 flex-grow overflow-hidden flex flex-col">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
          <h3 className="font-press-start text-sm">Available Pokémon</h3>
          
          {/* Search input */}
          <div className="relative w-full sm:w-auto sm:flex-1 sm:max-w-xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={16} className="text-gray-400" />
            </div>
            <input
              type="text"
              className="pokemon-input pl-9 py-1 w-full text-sm"
              placeholder="Search..."
              value={search}
              onChange={handleSearchChange}
            />
          </div>
        </div>
        
        {/* Pokémon list */}
        <div className="overflow-y-auto flex-grow">
          {loading ? (
            <div className="text-center py-6">
              <div className="animate-spin h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
              <p className="mt-4">Loading Pokémon...</p>
            </div>
          ) : error && !searchResults.length ? (
            <div className="text-center py-6">
              <p className="text-red-500">{error}</p>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="text-center py-6">
              <p>No Pokémon found matching your search.</p>
              <button
                className="mt-4 pokemon-button-secondary text-sm"
                onClick={() => setSearch('')}
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {searchResults.map((pokemon) => (
                <button
                  key={pokemon.id}
                  onClick={() => handleAddPokemon(pokemon)}
                  className={`text-left p-2 rounded-lg hover:bg-gray-100 transition-colors flex items-center space-x-2 ${
                    selectedPokemons.some(p => p.id === pokemon.id) ? 'opacity-50' : ''
                  }`}
                  disabled={selectedPokemons.some(p => p.id === pokemon.id) || selectedPokemons.length >= 6}
                >
                  <img
                    src={pokemon.sprites.front_default}
                    alt={pokemon.name}
                    className="w-10 h-10 object-contain"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                    }}
                  />
                  <div>
                    <div className="text-xs text-gray-500">{formatPokemonId(pokemon.id)}</div>
                    <div className="font-semibold text-sm">{formatPokemonName(pokemon.name)}</div>
                    <div className="flex flex-wrap gap-1 mt-0.5">
                      {pokemon.types.map((typeInfo) => (
                        <span
                          key={typeInfo.type.name}
                          className="px-1 py-0.5 rounded text-white text-xxs uppercase"
                          style={{ 
                            backgroundColor: getTypeColor(typeInfo.type.name),
                            fontSize: '0.65rem'
                          }}
                        >
                          {typeInfo.type.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  {!selectedPokemons.some(p => p.id === pokemon.id) && selectedPokemons.length < 6 && (
                    <Plus size={16} className="ml-auto text-gray-400" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
        
        {/* Pagination */}
        {!loading && searchResults.length > 0 && !search && (
          <div className="flex justify-center mt-4 space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded ${
                currentPage === 1
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-200 hover:bg-gray-300'
              }`}
            >
              Prev
            </button>
            <span className="px-3 py-1 bg-gray-100 rounded">
              Page {currentPage}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300"
            >
              Next
            </button>
          </div>
        )}
      </div>
      
      {/* Error message */}
      {error && (
        <div className="p-3 bg-red-100 text-red-700 text-sm">
          {error}
        </div>
      )}
      
      {/* Footer with actions */}
      <div className="p-4 border-t border-gray-200 flex justify-between">
        <button
          onClick={onComplete}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
          disabled={saving}
        >
          Cancel
        </button>
        <button
          onClick={handleSaveTeam}
          className="pokemon-button-primary"
          disabled={saving}
        >
          {saving ? 'Saving...' : isEditMode ? 'Update Team' : 'Create Team'}
        </button>
      </div>
    </>
  );

  return (
    <ResponsiveModal
      isOpen={true}
      onClose={onComplete}
      title={isEditMode ? 'Edit Team' : 'Create New Team'}
      titleBgColor="bg-blue-500"
      maxWidth="max-w-4xl"
    >
      {modalContent}
    </ResponsiveModal>
  );
};

export default TeamCreator;