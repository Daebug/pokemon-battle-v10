import axios from 'axios';

// PokeAPI base URL
const POKE_API_URL = 'https://pokeapi.co/api/v2';
// JSON Server base URL
const JSON_SERVER_URL = 'http://localhost:3001';

// Create axios instances
const pokeApi = axios.create({
  baseURL: POKE_API_URL,
});

const jsonServer = axios.create({
  baseURL: JSON_SERVER_URL,
});

// PokeAPI Services
export const fetchPokemons = async (limit = 20, offset = 0) => {
  try {
    const response = await pokeApi.get(`/pokemon?limit=${limit}&offset=${offset}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching pokemons:', error);
    throw error;
  }
};

export const fetchPokemonDetail = async (idOrName) => {
  try {
    const response = await pokeApi.get(`/pokemon/${idOrName}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching pokemon ${idOrName}:`, error);
    throw error;
  }
};

export const fetchPokemonSpecies = async (idOrName) => {
  try {
    const response = await pokeApi.get(`/pokemon-species/${idOrName}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching pokemon species ${idOrName}:`, error);
    throw error;
  }
};

export const fetchEvolutionChain = async (url) => {
  try {
    // Extract the ID from the URL
    const id = url.split('/').filter(Boolean).pop();
    const response = await pokeApi.get(`/evolution-chain/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching evolution chain:', error);
    throw error;
  }
};

export const fetchPokemonsByType = async (type) => {
  try {
    const response = await pokeApi.get(`/type/${type}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching pokemons of type ${type}:`, error);
    throw error;
  }
};

export const fetchPokemonsByName = async (name) => {
  try {
    const response = await pokeApi.get(`/pokemon/${name.toLowerCase()}`);
    return [response.data]; // Return as array for consistency
  } catch (error) {
    console.error(`Error fetching pokemon with name ${name}:`, error);
    return []; // Return empty array if not found
  }
};

// JSON Server Services
// Favorites
export const getFavorites = async () => {
  try {
    const response = await jsonServer.get('/favorites');
    return response.data;
  } catch (error) {
    console.error('Error fetching favorites:', error);
    throw error;
  }
};

export const addFavorite = async (pokemon) => {
  try {
    const response = await jsonServer.post('/favorites', pokemon);
    return response.data;
  } catch (error) {
    console.error('Error adding favorite:', error);
    throw error;
  }
};

export const removeFavorite = async (id) => {
  try {
    await jsonServer.delete(`/favorites/${id}`);
    return true;
  } catch (error) {
    console.error('Error removing favorite:', error);
    throw error;
  }
};

// Teams
export const getTeams = async () => {
  try {
    const response = await jsonServer.get('/teams');
    return response.data;
  } catch (error) {
    console.error('Error fetching teams:', error);
    throw error;
  }
};

export const getTeam = async (id) => {
  try {
    const response = await jsonServer.get(`/teams/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching team ${id}:`, error);
    throw error;
  }
};

export const createTeam = async (team) => {
  try {
    const response = await jsonServer.post('/teams', team);
    return response.data;
  } catch (error) {
    console.error('Error creating team:', error);
    throw error;
  }
};

export const updateTeam = async (id, team) => {
  try {
    const response = await jsonServer.put(`/teams/${id}`, team);
    return response.data;
  } catch (error) {
    console.error(`Error updating team ${id}:`, error);
    throw error;
  }
};

export const deleteTeam = async (id) => {
  try {
    await jsonServer.delete(`/teams/${id}`);
    return true;
  } catch (error) {
    console.error(`Error deleting team ${id}:`, error);
    throw error;
  }
};

// Battle History
export const getBattleHistory = async () => {
  try {
    const response = await jsonServer.get('/history');
    return response.data;
  } catch (error) {
    console.error('Error fetching battle history:', error);
    throw error;
  }
};

export const addBattleRecord = async (record) => {
  try {
    const response = await jsonServer.post('/history', record);
    return response.data;
  } catch (error) {
    console.error('Error adding battle record:', error);
    throw error;
  }
};

export default {
  fetchPokemons,
  fetchPokemonDetail,
  fetchPokemonSpecies,
  fetchEvolutionChain,
  fetchPokemonsByType,
  fetchPokemonsByName,
  getFavorites,
  addFavorite,
  removeFavorite,
  getTeams,
  getTeam,
  createTeam,
  updateTeam,
  deleteTeam,
  getBattleHistory,
  addBattleRecord,
};