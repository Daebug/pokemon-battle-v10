import { createContext, useState, useEffect, useContext } from 'react';
import { getTeams, getTeam, createTeam, updateTeam, deleteTeam } from '../services/api';

const TeamsContext = createContext();

export const useTeams = () => useContext(TeamsContext);

export const TeamsProvider = ({ children }) => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        setLoading(true);
        const data = await getTeams();
        setTeams(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching teams:', err);
        setError('Failed to load teams. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchTeams();
  }, []);

  const getTeamById = async (teamId) => {
    try {
      const team = await getTeam(teamId);
      return team;
    } catch (err) {
      console.error(`Error fetching team ${teamId}:`, err);
      setError(`Failed to load team ${teamId}. Please try again later.`);
      return null;
    }
  };

  const createNewTeam = async (teamData) => {
    try {
      // Validate team data
      if (!teamData.name) {
        throw new Error('Team name is required');
      }

      if (!teamData.pokemons || teamData.pokemons.length === 0) {
        throw new Error('Team must have at least one Pokémon');
      }

      if (teamData.pokemons.length > 6) {
        throw new Error('Team cannot have more than 6 Pokémon');
      }

      // Create team in the API
      const newTeam = await createTeam({
        ...teamData,
        createdAt: new Date().toISOString()
      });
      
      setTeams(prevTeams => [...prevTeams, newTeam]);
      return newTeam;
    } catch (err) {
      console.error('Error creating team:', err);
      setError(err.message || 'Failed to create team. Please try again later.');
      return null;
    }
  };

  const updateExistingTeam = async (teamId, teamData) => {
    try {
      // Validate team data
      if (!teamData.name) {
        throw new Error('Team name is required');
      }

      if (!teamData.pokemons || teamData.pokemons.length === 0) {
        throw new Error('Team must have at least one Pokémon');
      }

      if (teamData.pokemons.length > 6) {
        throw new Error('Team cannot have more than 6 Pokémon');
      }

      // Update team in the API
      const updatedTeam = await updateTeam(teamId, {
        ...teamData,
        updatedAt: new Date().toISOString()
      });
      
      setTeams(prevTeams => prevTeams.map(team => 
        team.id === teamId ? updatedTeam : team
      ));
      
      return updatedTeam;
    } catch (err) {
      console.error(`Error updating team ${teamId}:`, err);
      setError(err.message || 'Failed to update team. Please try again later.');
      return null;
    }
  };

  const deleteExistingTeam = async (teamId) => {
    try {
      await deleteTeam(teamId);
      setTeams(prevTeams => prevTeams.filter(team => team.id !== teamId));
      return true;
    } catch (err) {
      console.error(`Error deleting team ${teamId}:`, err);
      setError('Failed to delete team. Please try again later.');
      return false;
    }
  };

  // Add a Pokémon to a team
  const addPokemonToTeam = async (teamId, pokemon) => {
    try {
      const team = teams.find(t => t.id === teamId);
      if (!team) {
        throw new Error(`Team with ID ${teamId} not found`);
      }

      if (team.pokemons.length >= 6) {
        throw new Error('Team already has the maximum of 6 Pokémon');
      }

      // Check if Pokémon is already in the team
      if (team.pokemons.some(p => p.id === pokemon.id)) {
        throw new Error(`${pokemon.name} is already in this team`);
      }

      // Prepare the pokemon data
      const simplifiedPokemon = {
        id: pokemon.id,
        name: pokemon.name,
        types: pokemon.types.map(t => typeof t === 'string' ? t : t.type.name),
        sprite: pokemon.sprites.front_default || pokemon.sprites.other['official-artwork'].front_default,
        stats: pokemon.stats
      };

      // Add Pokemon to the team
      const updatedTeam = {
        ...team,
        pokemons: [...team.pokemons, simplifiedPokemon],
        updatedAt: new Date().toISOString()
      };

      return await updateExistingTeam(teamId, updatedTeam);
    } catch (err) {
      console.error(`Error adding Pokémon to team ${teamId}:`, err);
      setError(err.message || 'Failed to add Pokémon to team. Please try again later.');
      return null;
    }
  };

  // Remove a Pokémon from a team
  const removePokemonFromTeam = async (teamId, pokemonId) => {
    try {
      const team = teams.find(t => t.id === teamId);
      if (!team) {
        throw new Error(`Team with ID ${teamId} not found`);
      }

      if (team.pokemons.length <= 1) {
        throw new Error('Team must have at least one Pokémon');
      }

      // Remove Pokemon from the team
      const updatedTeam = {
        ...team,
        pokemons: team.pokemons.filter(p => p.id !== pokemonId),
        updatedAt: new Date().toISOString()
      };

      return await updateExistingTeam(teamId, updatedTeam);
    } catch (err) {
      console.error(`Error removing Pokémon from team ${teamId}:`, err);
      setError(err.message || 'Failed to remove Pokémon from team. Please try again later.');
      return null;
    }
  };

  const value = {
    teams,
    loading,
    error,
    getTeamById,
    createNewTeam,
    updateExistingTeam,
    deleteExistingTeam,
    addPokemonToTeam,
    removePokemonFromTeam
  };

  return (
    <TeamsContext.Provider value={value}>
      {children}
    </TeamsContext.Provider>
  );
};

export default TeamsContext;