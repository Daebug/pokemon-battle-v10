import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, Info, HelpCircle } from 'lucide-react';
import soundService from '../../services/soundService';

const GameGuide = ({ isOpen, onClose }) => {
  const [currentSection, setCurrentSection] = useState('overview');
  
  // Handle button click sound
  const handleButtonClick = () => {
    soundService.playSound('buttonClick');
  };
  
  // Guide sections
  const sections = [
    { id: 'overview', label: 'Overview' },
    { id: 'pokedex', label: 'Pokédex' },
    { id: 'teams', label: 'Teams' },
    { id: 'battle', label: 'Battle System' },
    { id: 'types', label: 'Type Chart' },
    { id: 'controls', label: 'Controls' },
  ];
  
  // Render the content for the current section
  const renderContent = () => {
    switch (currentSection) {
      case 'overview':
        return (
          <div>
            <h3 className="font-press-start text-lg mb-4">Welcome to Poké Battle!</h3>
            <p className="mb-4">
              Poké Battle is a classic Pokémon battle game where you can battle with your
              favorite Pokémon against AI opponents. Build your team, choose your moves, and
              become the ultimate Pokémon master!
            </p>
            <h4 className="font-press-start text-sm mt-6 mb-2">Main Features:</h4>
            <ul className="space-y-2 list-disc pl-5">
              <li>Browse the complete Pokédex with detailed information about each Pokémon</li>
              <li>Create and manage teams of up to 6 Pokémon</li>
              <li>Challenge AI opponents in single and team battles</li>
              <li>Save your favorite Pokémon for quick access</li>
              <li>View your battle history</li>
            </ul>
          </div>
        );
      
      case 'pokedex':
        return (
          <div>
            <h3 className="font-press-start text-lg mb-4">Pokédex</h3>
            <p className="mb-4">
              The Pokédex is your complete guide to all Pokémon. Browse, search, and filter to find
              information about any Pokémon.
            </p>
            <h4 className="font-press-start text-sm mt-6 mb-2">Features:</h4>
            <ul className="space-y-2 list-disc pl-5">
              <li>View basic information like type, height, weight, and abilities</li>
              <li>Examine detailed stats such as HP, Attack, Defense, etc.</li>
              <li>See all available moves for each Pokémon</li>
              <li>Explore the evolution chain</li>
              <li>Add Pokémon to your favorites or teams directly from the Pokédex</li>
            </ul>
            <h4 className="font-press-start text-sm mt-6 mb-2">Tips:</h4>
            <ul className="space-y-2 list-disc pl-5">
              <li>Use the search bar to find Pokémon by name or ID</li>
              <li>Filter by type to find Pokémon of a specific element</li>
              <li>Click on a Pokémon card to view more details</li>
            </ul>
          </div>
        );
      
      case 'teams':
        return (
          <div>
            <h3 className="font-press-start text-lg mb-4">Teams</h3>
            <p className="mb-4">
              Create and manage teams of up to 6 Pokémon to use in battles. A well-balanced team
              will give you an advantage against various opponents.
            </p>
            <h4 className="font-press-start text-sm mt-6 mb-2">Team Building:</h4>
            <ul className="space-y-2 list-disc pl-5">
              <li>Create multiple teams for different strategies</li>
              <li>Add up to 6 Pokémon to each team</li>
              <li>Edit or delete teams at any time</li>
              <li>Choose a good type balance for your team</li>
            </ul>
            <div className="bg-blue-100 p-4 rounded-lg mt-6">
              <h4 className="font-press-start text-sm mb-2 flex items-center">
                <Info className="mr-2" size={16} />
                Team Building Tips
              </h4>
              <ul className="space-y-2 list-disc pl-5 text-sm">
                <li>Include Pokémon with different types to counter various opponents</li>
                <li>Balance offensive and defensive Pokémon</li>
                <li>Consider speed stats to get the first attack</li>
                <li>Try to cover your team's weaknesses with resistances from other team members</li>
              </ul>
            </div>
          </div>
        );
      
      case 'battle':
        return (
          <div>
            <h3 className="font-press-start text-lg mb-4">Battle System</h3>
            <p className="mb-4">
              Challenge AI opponents in turn-based battles using your favorite Pokémon or teams.
            </p>
            <h4 className="font-press-start text-sm mt-6 mb-2">Battle Types:</h4>
            <ul className="space-y-2 list-disc pl-5">
              <li><span className="font-bold">Single Battle:</span> 1v1 battle with one Pokémon</li>
              <li><span className="font-bold">Team Battle:</span> Battle with up to 6 Pokémon per team</li>
            </ul>
            
            <h4 className="font-press-start text-sm mt-6 mb-2">Battle Mechanics:</h4>
            <ul className="space-y-2 list-disc pl-5">
              <li><span className="font-bold">Turn-Based:</span> You and your opponent take turns selecting moves</li>
              <li><span className="font-bold">Speed:</span> The Pokémon with higher Speed stat usually attacks first</li>
              <li><span className="font-bold">Type Effectiveness:</span> Attacks are super effective, normal, or not very effective based on type matchups</li>
              <li><span className="font-bold">Critical Hits:</span> Attacks have a chance to deal extra damage</li>
              <li><span className="font-bold">Fainting:</span> A Pokémon faints when its HP reaches 0</li>
              <li><span className="font-bold">Victory:</span> Win by defeating all of your opponent's Pokémon</li>
            </ul>
            
            <h4 className="font-press-start text-sm mt-6 mb-2">Difficulty Levels:</h4>
            <ul className="space-y-2 list-disc pl-5">
              <li><span className="font-bold">Easy:</span> AI makes random moves without strategy</li>
              <li><span className="font-bold">Medium:</span> AI occasionally uses strategic moves</li>
              <li><span className="font-bold">Hard:</span> AI uses optimal strategy and type advantages</li>
            </ul>
          </div>
        );
      
      case 'types':
        return (
          <div>
            <h3 className="font-press-start text-lg mb-4">Type Chart</h3>
            <p className="mb-4">
              Type effectiveness plays a crucial role in battles. Understanding type matchups
              will give you a strategic advantage.
            </p>
            
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-200">
                    <th className="border border-gray-300 p-1">Type</th>
                    <th className="border border-gray-300 p-1">Super Effective Against</th>
                    <th className="border border-gray-300 p-1">Not Very Effective Against</th>
                    <th className="border border-gray-300 p-1">No Effect Against</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-300 p-1 bg-gray-300">Normal</td>
                    <td className="border border-gray-300 p-1">-</td>
                    <td className="border border-gray-300 p-1">Rock, Steel</td>
                    <td className="border border-gray-300 p-1">Ghost</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-1 bg-red-300">Fire</td>
                    <td className="border border-gray-300 p-1">Grass, Ice, Bug, Steel</td>
                    <td className="border border-gray-300 p-1">Fire, Water, Rock, Dragon</td>
                    <td className="border border-gray-300 p-1">-</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-1 bg-blue-300">Water</td>
                    <td className="border border-gray-300 p-1">Fire, Ground, Rock</td>
                    <td className="border border-gray-300 p-1">Water, Grass, Dragon</td>
                    <td className="border border-gray-300 p-1">-</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-1 bg-yellow-300">Electric</td>
                    <td className="border border-gray-300 p-1">Water, Flying</td>
                    <td className="border border-gray-300 p-1">Electric, Grass, Dragon</td>
                    <td className="border border-gray-300 p-1">Ground</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-1 bg-green-300">Grass</td>
                    <td className="border border-gray-300 p-1">Water, Ground, Rock</td>
                    <td className="border border-gray-300 p-1">Fire, Grass, Poison, Flying, Bug, Dragon, Steel</td>
                    <td className="border border-gray-300 p-1">-</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-1 bg-blue-200">Ice</td>
                    <td className="border border-gray-300 p-1">Grass, Ground, Flying, Dragon</td>
                    <td className="border border-gray-300 p-1">Fire, Water, Ice, Steel</td>
                    <td className="border border-gray-300 p-1">-</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-1 bg-red-700 text-white">Fighting</td>
                    <td className="border border-gray-300 p-1">Normal, Ice, Rock, Dark, Steel</td>
                    <td className="border border-gray-300 p-1">Poison, Flying, Psychic, Bug, Fairy</td>
                    <td className="border border-gray-300 p-1">Ghost</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-1 bg-purple-500 text-white">Poison</td>
                    <td className="border border-gray-300 p-1">Grass, Fairy</td>
                    <td className="border border-gray-300 p-1">Poison, Ground, Rock, Ghost</td>
                    <td className="border border-gray-300 p-1">Steel</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div className="mt-6 bg-yellow-100 p-4 rounded-lg">
              <p className="text-sm">
                This is a simplified version of the type chart. The full chart includes all 18 types.
                Remember that some Pokémon have dual types, which can lead to different effectiveness multipliers.
              </p>
            </div>
          </div>
        );
      
      case 'controls':
        return (
          <div>
            <h3 className="font-press-start text-lg mb-4">Controls & Navigation</h3>
            
            <h4 className="font-press-start text-sm mt-6 mb-2">General Navigation:</h4>
            <ul className="space-y-2 list-disc pl-5">
              <li>Use the navigation bar to access different sections of the game</li>
              <li>Click on cards and buttons to interact with the game</li>
              <li>Use the back buttons to return to previous screens</li>
            </ul>
            
            <h4 className="font-press-start text-sm mt-6 mb-2">Battle Controls:</h4>
            <ul className="space-y-2 list-disc pl-5">
              <li>Click on move buttons to select an attack during your turn</li>
              <li>In team battles, use the "Switch Pokémon" button to change your active Pokémon</li>
              <li>Wait for your opponent to make their move during their turn</li>
              <li>View the battle log to see what happened in previous turns</li>
            </ul>
            
            <h4 className="font-press-start text-sm mt-6 mb-2">Keyboard Shortcuts:</h4>
            <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
              <div className="border border-gray-200 rounded p-2 bg-gray-50">
                <span className="font-mono bg-gray-200 px-2 py-1 rounded">Esc</span>
                <span className="ml-2">Close dialogs</span>
              </div>
              <div className="border border-gray-200 rounded p-2 bg-gray-50">
                <span className="font-mono bg-gray-200 px-2 py-1 rounded">Space</span>
                <span className="ml-2">Confirm selection</span>
              </div>
              <div className="border border-gray-200 rounded p-2 bg-gray-50">
                <span className="font-mono bg-gray-200 px-2 py-1 rounded">1-4</span>
                <span className="ml-2">Select moves 1-4</span>
              </div>
              <div className="border border-gray-200 rounded p-2 bg-gray-50">
                <span className="font-mono bg-gray-200 px-2 py-1 rounded">S</span>
                <span className="ml-2">Switch Pokémon</span>
              </div>
            </div>
            
            <div className="mt-6 bg-green-100 p-4 rounded-lg">
              <h4 className="font-press-start text-sm mb-2 flex items-center">
                <HelpCircle className="mr-2" size={16} />
                Need More Help?
              </h4>
              <p className="text-sm">
                Check the Settings page for sound options, theme preferences, and other customizations
                to enhance your gaming experience.
              </p>
            </div>
          </div>
        );
      
      default:
        return <div>Section not found</div>;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-xl pixel-border overflow-hidden max-w-4xl w-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-blue-500 text-white p-4 flex justify-between items-center">
          <h2 className="font-press-start text-lg">Game Guide</h2>
          <button
            onClick={() => {
              handleButtonClick();
              onClose();
            }}
            className="p-1 rounded-full hover:bg-blue-600 transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
        
        {/* Content */}
        <div className="flex flex-col md:flex-row flex-grow overflow-hidden">
          {/* Sidebar */}
          <div className="bg-gray-100 w-full md:w-64 md:flex-shrink-0 border-b md:border-b-0 md:border-r border-gray-200">
            <nav className="p-4">
              <ul className="space-y-2">
                {sections.map((section) => (
                  <li key={section.id}>
                    <button
                      onClick={() => {
                        handleButtonClick();
                        setCurrentSection(section.id);
                      }}
                      className={`w-full text-left px-4 py-2 rounded-lg flex items-center justify-between ${
                        currentSection === section.id
                          ? 'bg-blue-500 text-white'
                          : 'hover:bg-gray-200'
                      }`}
                    >
                      <span>{section.label}</span>
                      {currentSection === section.id && (
                        <ChevronRight size={16} />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          
          {/* Main content */}
          <div className="flex-grow p-6 overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSection}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        
        {/* Footer */}
        <div className="border-t border-gray-200 p-4 bg-gray-50 flex justify-between items-center">
          <div className="text-sm text-gray-500">
            Poké Battle v1.0.0
          </div>
          <button
            onClick={() => {
              handleButtonClick();
              onClose();
            }}
            className="pokemon-button-secondary"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default GameGuide;