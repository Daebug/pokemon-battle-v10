import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X, Home, List, Heart, Users, Swords, History, Settings, HelpCircle } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';
import soundService from '../../services/soundService';
import GameGuide from '../guide/GameGuide';

const Layout = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showGameGuide, setShowGameGuide] = useState(false);
  const location = useLocation();
  const { settings } = useSettings();
  
  // Play appropriate background music based on current page
  useEffect(() => {
    if (!settings.musicEnabled) return;
    
    let musicTrack = 'titleScreen';
    
    if (location.pathname === '/') {
      musicTrack = 'titleScreen';
    } else if (location.pathname.includes('/pokedex') || location.pathname.includes('/pokemon/')) {
      musicTrack = 'pokedexBrowse';
    } else if (location.pathname.includes('/battle')) {
      musicTrack = 'battleNormal';
    } else if (location.pathname.includes('/teams')) {
      musicTrack = 'teamBuilder';
    }
    
    soundService.playMusic(musicTrack);
    
    // Cleanup function to stop music when component unmounts
    return () => {
      soundService.stopMusic();
    };
  }, [location.pathname, settings.musicEnabled]);
  
  // Close menu when location changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);
  
  const toggleMenu = () => {
    soundService.playSound('menuOpen');
    setIsMenuOpen(!isMenuOpen);
  };
  
  const closeMenu = () => {
    soundService.playSound('buttonClick');
    setIsMenuOpen(false);
  };
  
  // Handle link click sound
  const handleLinkClick = () => {
    soundService.playSound('buttonClick');
  };
  
  const navItems = [
    { path: '/', label: 'Home', icon: <Home size={20} /> },
    { path: '/pokedex', label: 'Pokédex', icon: <List size={20} /> },
    { path: '/favorites', label: 'Favorites', icon: <Heart size={20} /> },
    { path: '/teams', label: 'Teams', icon: <Users size={20} /> },
    { path: '/battle', label: 'Battle', icon: <Swords size={20} /> },
    { path: '/history', label: 'History', icon: <History size={20} /> },
    { path: '/settings', label: 'Settings', icon: <Settings size={20} /> },
  ];
  
  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <header className="bg-red-500 text-white shadow-lg sticky top-0 z-30">
        <div className="container-game py-2 md:py-4">
          <div className="flex justify-between items-center">
            <Link 
              to="/" 
              className="flex items-center space-x-2"
              onClick={handleLinkClick}
            >
              <img 
                src="/pokeball-icon.png" 
                alt="Pokéball" 
                className="w-6 h-6 md:w-8 md:h-8"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
                }}
              />
              <h1 className="game-title text-base md:text-xl lg:text-2xl">Poke Battle</h1>
            </Link>
            
            <div className="flex items-center space-x-2">
              {/* Help Button */}
              <button 
                className="p-1 md:p-2 rounded-lg hover:bg-red-600 transition-colors"
                onClick={() => {
                  soundService.playSound('buttonClick');
                  setShowGameGuide(true);
                }}
                aria-label="Game Guide"
              >
                <HelpCircle size={20} />
              </button>
              
              {/* Mobile Menu Button */}
              <button 
                className="md:hidden p-1 md:p-2 rounded-lg hover:bg-red-600 transition-colors"
                onClick={toggleMenu}
                aria-label="Toggle menu"
              >
                {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-1 lg:space-x-4">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-1 p-2 rounded text-sm hover:bg-red-600 transition-colors ${
                    location.pathname === item.path ? 'font-bold bg-red-600' : ''
                  }`}
                  onClick={handleLinkClick}
                >
                  {item.icon}
                  <span className="hidden lg:inline">{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </header>
      
      {/* Mobile Navigation */}
      <motion.div 
        className={`md:hidden bg-red-500 text-white shadow-lg fixed inset-x-0 top-[48px] z-20 overflow-hidden`}
        initial={false}
        animate={{ height: isMenuOpen ? 'auto' : 0 }}
        transition={{ duration: 0.3 }}
      >
        <nav className="container-game py-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-2 p-3 rounded hover:bg-red-600 transition-colors ${
                location.pathname === item.path ? 'font-bold bg-red-600' : ''
              }`}
              onClick={closeMenu}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </motion.div>
      
      {/* Backdrop for mobile menu */}
      {isMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-10"
          onClick={closeMenu}
        ></div>
      )}
      
      {/* Main Content */}
      <main className="flex-grow container-game py-4 md:py-6 pt-4 md:pt-6">
        {children}
      </main>
      
      {/* Footer */}
      <footer className="bg-gray-950 text-white py-3 md:py-4 mt-auto">
        <div className="container-game text-center">
          <p className="pixel-text text-sm md:text-base">Poké Battle Game &copy; 2025</p>
          <p className="text-xs md:text-sm mt-1">Powered by <a href="https://pokeapi.co/" target="_blank" rel="noopener noreferrer" className="text-yellow-500 hover:underline">PokéAPI</a></p>
        </div>
      </footer>
      
      {/* Game Guide Modal */}
      <GameGuide 
        isOpen={showGameGuide} 
        onClose={() => setShowGameGuide(false)} 
      />
    </div>
  );
};

export default Layout;