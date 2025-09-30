import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Search } from 'lucide-react';
import { useTeams } from '../contexts/TeamsContext';
import TeamList from '../components/teams/TeamList';
import TeamCreator from '../components/teams/TeamCreator';

const TeamsPage = () => {
  const { teams, loading, error } = useTeams();
  const [search, setSearch] = useState('');
  const [isCreatingTeam, setIsCreatingTeam] = useState(false);

  // Filter teams based on search
  const filteredTeams = teams.filter(team => {
    const searchLower = search.toLowerCase();
    return (
      team.name.toLowerCase().includes(searchLower) ||
      team.pokemons.some(pokemon => 
        pokemon.name.toLowerCase().includes(searchLower) ||
        (pokemon.types && pokemon.types.some(type => 
          typeof type === 'string' 
            ? type.toLowerCase().includes(searchLower)
            : type.type?.name.toLowerCase().includes(searchLower)
        ))
      )
    );
  });

  // Handle search change
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  // Toggle team creation modal
  const toggleTeamCreator = () => {
    setIsCreatingTeam(!isCreatingTeam);
  };

  // After team is created or canceled
  const handleTeamComplete = () => {
    setIsCreatingTeam(false);
  };

  // Animations
  const pageVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.5 } }
  };

  // Render loading state
  if (loading) {
    return (
      <div className="text-center py-10">
        <div className="animate-spin h-16 w-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
        <p className="mt-4 font-pixel text-lg">Loading teams...</p>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="text-center py-10">
        <p className="text-xl font-press-start text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <motion.div
      className="space-y-6"
      variants={pageVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="flex items-center justify-center mb-2">
        <Users className="text-blue-500 mr-2" size={28} />
        <h1 className="game-title text-center">Your Teams</h1>
      </div>
      
      <div className="flex flex-wrap justify-between items-center gap-4">
        {/* Create team button */}
        <button
          onClick={toggleTeamCreator}
          className="pokemon-button-primary flex items-center"
        >
          <Plus size={18} className="mr-1" />
          Create New Team
        </button>
        
        {/* Search input */}
        {teams.length > 0 && (
          <div className="relative w-full md:w-auto md:flex-1 md:max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            </div>
            <input
              type="text"
              className="pokemon-input pl-10 w-full"
              placeholder="Search teams..."
              value={search}
              onChange={handleSearchChange}
            />
          </div>
        )}
      </div>
      
      {/* Team creation modal */}
      <AnimatePresence>
        {isCreatingTeam && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black bg-opacity-50"
            onClick={(e) => {
              if (e.target === e.currentTarget) toggleTeamCreator();
            }}
          >
            <TeamCreator onComplete={handleTeamComplete} />
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* No teams message */}
      {teams.length === 0 ? (
        <motion.div 
          className="text-center py-10 pixel-border bg-white rounded-xl p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p className="text-xl font-pixel mb-6">You haven't created any teams yet!</p>
          <p className="mb-6">Create a team of up to 6 Pokémon to battle with.</p>
          <button onClick={toggleTeamCreator} className="pokemon-button-primary">
            <Plus size={18} className="inline mr-1" />
            Create Your First Team
          </button>
        </motion.div>
      ) : (
        <>
          {/* No results after search */}
          {filteredTeams.length === 0 && (
            <div className="text-center py-6 pixel-border bg-white rounded-xl p-6">
              <p className="text-xl font-pixel mb-4">No teams found matching your search.</p>
              <button
                className="pokemon-button-secondary"
                onClick={() => setSearch('')}
              >
                Clear Search
              </button>
            </div>
          )}
          
          {/* Teams list */}
          <TeamList teams={filteredTeams} />
        </>
      )}
      
      {/* Battle call to action */}
      {teams.length > 0 && (
        <div className="text-center py-6 mt-8 pixel-border bg-red-500 rounded-xl p-6 text-white">
          <h2 className="font-press-start text-xl mb-4">Ready to battle?</h2>
          <p className="mb-6">Take your team to the arena and test their strength!</p>
          <Link to="/battle" className="bg-white text-red-500 font-press-start px-6 py-3 rounded-lg inline-block hover:bg-gray-100 transition-colors">
            Battle Now
          </Link>
        </div>
      )}
    </motion.div>
  );
};

export default TeamsPage;