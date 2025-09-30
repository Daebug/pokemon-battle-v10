import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Pokedex from '../components/pokedex/Pokedex';
import SearchFilter from '../components/pokedex/SearchFilter';
import Pagination from '../components/pokedex/Pagination';
import { fetchPokemons, fetchPokemonDetail } from '../services/api';
import { getAllTypes } from '../utils/typeEffectiveness';

const PokedexPage = () => {
  const [pokemons, setPokemons] = useState([]);
  const [filteredPokemons, setFilteredPokemons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const pokemonsPerPage = 20;

  // Fetch initial pokemons list
  useEffect(() => {
    const fetchInitialPokemons = async () => {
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
        
        setPokemons(detailedPokemons);
        setFilteredPokemons(detailedPokemons);
        setTotalPages(Math.ceil(response.count / pokemonsPerPage));
        setError(null);
      } catch (error) {
        console.error('Error fetching pokemons:', error);
        setError('Failed to load Pokémon data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialPokemons();
  }, [currentPage]);

  // Handle search and filter
  useEffect(() => {
    if (!pokemons.length) return;

    let filtered = [...pokemons];

    // Filter by search term
    if (search) {
      const searchTerm = search.toLowerCase();
      filtered = filtered.filter(
        (pokemon) =>
          pokemon.name.toLowerCase().includes(searchTerm) ||
          pokemon.id.toString().includes(searchTerm)
      );
    }

    // Filter by type
    if (selectedType) {
      filtered = filtered.filter((pokemon) =>
        pokemon.types.some((t) => t.type.name === selectedType)
      );
    }

    setFilteredPokemons(filtered);
  }, [search, selectedType, pokemons]);

  // Handle search change
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  // Handle type filter change
  const handleTypeChange = (e) => {
    setSelectedType(e.target.value);
  };

  // Handle page change
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    // Scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="game-title text-center mb-6">Pokédex</h1>
        
        {/* Search and Filter */}
        <SearchFilter
          search={search}
          selectedType={selectedType}
          onSearchChange={handleSearchChange}
          onTypeChange={handleTypeChange}
          types={getAllTypes()}
        />
        
        {/* Pokedex Grid */}
        <Pokedex
          pokemons={filteredPokemons}
          loading={loading}
          error={error}
        />
        
        {/* Pagination */}
        {!loading && !error && filteredPokemons.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}
        
        {/* No Results Message */}
        {!loading && !error && filteredPokemons.length === 0 && (
          <div className="text-center py-10">
            <p className="text-xl font-pixel">No Pokémon found matching your search criteria.</p>
            <button
              className="mt-4 pokemon-button-secondary"
              onClick={() => {
                setSearch('');
                setSelectedType('');
              }}
            >
              Clear Filters
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default PokedexPage;