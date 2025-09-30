import { createContext, useState, useEffect, useContext } from 'react';
import { getFavorites, addFavorite, removeFavorite } from '../services/api';

const FavoritesContext = createContext();

export const useFavorites = () => useContext(FavoritesContext);

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        setLoading(true);
        const data = await getFavorites();
        setFavorites(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching favorites:', err);
        setError('Failed to load favorites. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, []);

  const addToFavorites = async (pokemon) => {
    try {
      // Check if pokemon is already in favorites
      const existingFavorite = favorites.find(fav => fav.id === pokemon.id);
      if (existingFavorite) {
        return false; // Already in favorites
      }

      // Add to favorites in the API
      const simplifiedPokemon = {
        id: pokemon.id,
        name: pokemon.name,
        types: pokemon.types.map(t => typeof t === 'string' ? t : t.type.name),
        sprite: pokemon.sprites.front_default || pokemon.sprites.other['official-artwork'].front_default,
        stats: pokemon.stats
      };

      const addedFavorite = await addFavorite(simplifiedPokemon);
      setFavorites(prevFavorites => [...prevFavorites, addedFavorite]);
      return true;
    } catch (err) {
      console.error('Error adding to favorites:', err);
      setError('Failed to add to favorites. Please try again later.');
      return false;
    }
  };

  const removeFromFavorites = async (pokemonId) => {
    try {
      // Find the favorite with the matching Pokemon ID
      const favoriteToRemove = favorites.find(fav => fav.id === pokemonId);
      if (!favoriteToRemove) {
        return false; // Not in favorites
      }

      // Remove from favorites in the API
      await removeFavorite(favoriteToRemove.id);
      setFavorites(prevFavorites => prevFavorites.filter(fav => fav.id !== pokemonId));
      return true;
    } catch (err) {
      console.error('Error removing from favorites:', err);
      setError('Failed to remove from favorites. Please try again later.');
      return false;
    }
  };

  const isFavorite = (pokemonId) => {
    return favorites.some(fav => fav.id === pokemonId);
  };

  const value = {
    favorites,
    loading,
    error,
    addToFavorites,
    removeFromFavorites,
    isFavorite
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
};

export default FavoritesContext;