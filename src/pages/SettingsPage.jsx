import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Volume2, Volume, Volume1, VolumeX, Palette, RotateCcw, MessageCircle, Clock } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import soundService from '../services/soundService';

const SettingsPage = () => {
  const { settings, loading, error, toggleSetting, updateSetting, resetSettings } = useSettings();
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  
  // Sound service settings (separate from general settings)
  const soundSettings = soundService.getSettings();
  const [soundVolume, setSoundVolume] = useState(soundSettings.volume * 100);
  const [musicVolume, setMusicVolume] = useState(soundSettings.musicVolume * 100);
  
  // Button click sound
  const handleButtonClick = () => {
    soundService.playSound('buttonClick');
  };
  
  // Handle sound volume change
  const handleSoundVolumeChange = (e) => {
    const newVolume = parseInt(e.target.value) / 100;
    setSoundVolume(e.target.value);
    soundService.setSoundVolume(newVolume);
    
    // Play a sound to preview the volume
    if (settings.soundEnabled) {
      soundService.playSound('buttonClick');
    }
  };
  
  // Handle music volume change
  const handleMusicVolumeChange = (e) => {
    const newVolume = parseInt(e.target.value) / 100;
    setMusicVolume(e.target.value);
    soundService.setMusicVolume(newVolume);
  };
  
  // Handle toggle settings
  const handleToggle = async (settingName) => {
    handleButtonClick();
    const success = await toggleSetting(settingName);
    
    if (success) {
      showSuccessToast();
    }
  };
  
  // Handle dropdown settings change
  const handleDropdownChange = async (settingName, e) => {
    handleButtonClick();
    const success = await updateSetting(settingName, e.target.value);
    
    if (success) {
      showSuccessToast();
    }
  };
  
  // Handle reset settings
  const handleResetSettings = async () => {
    handleButtonClick();
    setShowResetConfirm(false);
    
    const success = await resetSettings();
    
    if (success) {
      // Reset sound settings too
      setSoundVolume(70);
      setMusicVolume(50);
      soundService.setSoundVolume(0.7);
      soundService.setMusicVolume(0.5);
      
      showSuccessToast();
    }
  };
  
  // Show success message briefly
  const showSuccessToast = () => {
    setShowSuccessMessage(true);
    setTimeout(() => {
      setShowSuccessMessage(false);
    }, 2000);
  };
  
  // Theme options
  const themeOptions = [
    { value: 'default', label: 'Default' },
    { value: 'classic', label: 'Classic Gameboy' },
    { value: 'modern', label: 'Modern' },
    { value: 'dark', label: 'Dark Mode' },
    { value: 'light', label: 'Light Mode' }
  ];
  
  // Loading time options
  const loadingTimeOptions = [
    { value: 'fast', label: 'Fast (Skip Animations)' },
    { value: 'normal', label: 'Normal' },
    { value: 'slow', label: 'Slow (Extended Animations)' }
  ];

  if (loading) {
    return (
      <div className="text-center py-10">
        <div className="animate-spin h-16 w-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
        <p className="mt-4 font-pixel text-lg">Loading settings...</p>
      </div>
    );
  }

  return (
    <motion.div 
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center justify-center mb-2">
        <Settings className="text-blue-500 mr-2" size={28} />
        <h1 className="game-title text-center">Game Settings</h1>
      </div>
      
      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg pixel-border">
          {error}
        </div>
      )}
      
      {/* Success message toast */}
      {showSuccessMessage && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="fixed top-24 left-1/2 transform -translate-x-1/2 bg-green-100 text-green-700 px-4 py-2 rounded-lg shadow-lg pixel-border"
        >
          Settings saved successfully!
        </motion.div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sound Settings */}
        <motion.div 
          className="pixel-border bg-white rounded-xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="font-press-start text-lg mb-4 flex items-center">
            <Volume2 className="mr-2" size={20} />
            Sound Settings
          </h2>
          
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <label className="font-pixel">Sound Effects</label>
              <button
                onClick={() => handleToggle('soundEnabled')}
                className={`w-14 h-7 rounded-full ${
                  settings.soundEnabled ? 'bg-green-500' : 'bg-gray-300'
                } relative transition-colors duration-200 focus:outline-none`}
              >
                <span
                  className={`block w-5 h-5 bg-white rounded-full absolute top-1 transition-transform duration-200 ${
                    settings.soundEnabled ? 'right-1' : 'left-1'
                  }`}
                ></span>
              </button>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-pixel flex items-center">
                  <Volume1 className="mr-2" size={16} />
                  Sound Volume
                </label>
                <span className="text-sm font-mono">{soundVolume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={soundVolume}
                onChange={handleSoundVolumeChange}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                disabled={!settings.soundEnabled}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <label className="font-pixel">Background Music</label>
              <button
                onClick={() => handleToggle('musicEnabled')}
                className={`w-14 h-7 rounded-full ${
                  settings.musicEnabled ? 'bg-green-500' : 'bg-gray-300'
                } relative transition-colors duration-200 focus:outline-none`}
              >
                <span
                  className={`block w-5 h-5 bg-white rounded-full absolute top-1 transition-transform duration-200 ${
                    settings.musicEnabled ? 'right-1' : 'left-1'
                  }`}
                ></span>
              </button>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-pixel flex items-center">
                  {settings.musicEnabled ? (
                    <Volume className="mr-2" size={16} />
                  ) : (
                    <VolumeX className="mr-2" size={16} />
                  )}
                  Music Volume
                </label>
                <span className="text-sm font-mono">{musicVolume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={musicVolume}
                onChange={handleMusicVolumeChange}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                disabled={!settings.musicEnabled}
              />
            </div>
          </div>
        </motion.div>
        
        {/* Gameplay Settings */}
        <motion.div 
          className="pixel-border bg-white rounded-xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="font-press-start text-lg mb-4 flex items-center">
            <Settings className="mr-2" size={20} />
            Gameplay Settings
          </h2>
          
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <label className="font-pixel">Battle Animations</label>
              <button
                onClick={() => handleToggle('battleAnimationsEnabled')}
                className={`w-14 h-7 rounded-full ${
                  settings.battleAnimationsEnabled ? 'bg-green-500' : 'bg-gray-300'
                } relative transition-colors duration-200 focus:outline-none`}
              >
                <span
                  className={`block w-5 h-5 bg-white rounded-full absolute top-1 transition-transform duration-200 ${
                    settings.battleAnimationsEnabled ? 'right-1' : 'left-1'
                  }`}
                ></span>
              </button>
            </div>
            
            <div className="space-y-2">
              <label className="font-pixel block mb-2">Default Difficulty</label>
              <select
                value={settings.difficultyDefault}
                onChange={(e) => handleDropdownChange('difficultyDefault', e)}
                className="pokemon-input w-full"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="font-pixel block mb-2 flex items-center">
                <Clock className="mr-2" size={16} />
                Loading Time
              </label>
              <select
                value={settings.loadingTime}
                onChange={(e) => handleDropdownChange('loadingTime', e)}
                className="pokemon-input w-full"
              >
                {loadingTimeOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>
        
        {/* Visual Settings */}
        <motion.div 
          className="pixel-border bg-white rounded-xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="font-press-start text-lg mb-4 flex items-center">
            <Palette className="mr-2" size={20} />
            Visual Settings
          </h2>
          
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="font-pixel block mb-2">Theme</label>
              <select
                value={settings.theme}
                onChange={(e) => handleDropdownChange('theme', e)}
                className="pokemon-input w-full"
              >
                {themeOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="font-pixel block mb-2">Pokédex View</label>
              <div className="flex space-x-4">
                <button
                  onClick={() => updateSetting('pokedexView', 'grid')}
                  className={`flex-1 p-2 rounded-lg ${
                    settings.pokedexView === 'grid'
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-200 hover:bg-gray-300'
                  }`}
                >
                  Grid View
                </button>
                <button
                  onClick={() => updateSetting('pokedexView', 'list')}
                  className={`flex-1 p-2 rounded-lg ${
                    settings.pokedexView === 'list'
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-200 hover:bg-gray-300'
                  }`}
                >
                  List View
                </button>
              </div>
            </div>
          </div>
        </motion.div>
        
        {/* Game Information and Reset */}
        <motion.div 
          className="pixel-border bg-white rounded-xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="font-press-start text-lg mb-4 flex items-center">
            <MessageCircle className="mr-2" size={20} />
            Game Information
          </h2>
          
          <div className="space-y-6">
            <div className="bg-gray-100 p-4 rounded-lg">
              <h3 className="font-press-start text-sm mb-2">About</h3>
              <p className="text-sm">Poké Battle is a retro-inspired Pokémon battle game. Challenge AI opponents in single or team battles and become the ultimate Pokémon master!</p>
            </div>
            
            <div className="bg-gray-100 p-4 rounded-lg">
              <h3 className="font-press-start text-sm mb-2">Version</h3>
              <p className="text-sm">v1.0.0</p>
            </div>
            
            <div className="mt-6">
              <button
                onClick={() => {
                  handleButtonClick();
                  setShowResetConfirm(true);
                }}
                className="flex items-center justify-center w-full bg-red-100 hover:bg-red-200 text-red-700 font-press-start py-2 px-4 rounded-lg transition-colors"
              >
                <RotateCcw size={16} className="mr-2" />
                Reset All Settings
              </button>
            </div>
          </div>
        </motion.div>
      </div>
      
      {/* Reset confirmation modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-xl pixel-border p-6 max-w-md mx-4"
          >
            <h3 className="font-press-start text-lg mb-4">Reset Settings?</h3>
            <p className="mb-6">This will reset all settings to their default values. This action cannot be undone.</p>
            
            <div className="flex space-x-4">
              <button
                onClick={() => {
                  handleButtonClick();
                  setShowResetConfirm(false);
                }}
                className="flex-1 bg-gray-200 hover:bg-gray-300 font-press-start py-2 px-4 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleResetSettings}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-press-start py-2 px-4 rounded-lg"
              >
                Reset
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default SettingsPage;