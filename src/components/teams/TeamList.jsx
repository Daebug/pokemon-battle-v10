import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TeamCard from './TeamCard';
import TeamCreator from './TeamCreator';

const TeamList = ({ teams }) => {
  const [editingTeam, setEditingTeam] = useState(null);

  // Open edit team modal
  const handleEditTeam = (team) => {
    setEditingTeam(team);
  };

  // Close edit team modal
  const handleEditComplete = () => {
    setEditingTeam(null);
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

  return (
    <>
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {teams.map((team) => (
          <TeamCard 
            key={team.id} 
            team={team} 
            onEdit={() => handleEditTeam(team)} 
          />
        ))}
      </motion.div>
      
      {/* Edit team modal */}
      <AnimatePresence>
        {editingTeam && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black bg-opacity-50"
            onClick={(e) => {
              if (e.target === e.currentTarget) handleEditComplete();
            }}
          >
            <TeamCreator 
              onComplete={handleEditComplete} 
              editTeam={editingTeam} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default TeamList;