import { createContext, useState, useEffect, useContext } from 'react';
import soundService from '../services/soundService';

const SettingsContext = createContext();

export const useSettings = () => useContext(SettingsContext);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    soundEnabled: true,
    musicEnabled: true,
    battleAnimationsEnabled: true,
    difficultyDefault: 'medium',
    theme: 'default',
    pokedexView: 'grid',
    loadingTime: 'normal',
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load settings from localStorage and JSON Server on mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        
        // First try to load from localStorage for faster access
        const storedSettings = localStorage.getItem('pokemon_battle_settings');
        if (storedSettings) {
          const parsedSettings = JSON.parse(storedSettings);
          setSettings(prevSettings => ({
            ...prevSettings,
            ...parsedSettings
          }));
        }
        
        // Then try to load from JSON Server
        try {
          const response = await fetch('http://localhost:3001/settings');
          if (response.ok) {
            const serverSettings = await response.json();
            setSettings(prevSettings => ({
              ...prevSettings,
              ...serverSettings
            }));
            
            // Also synchronize with localStorage
            localStorage.setItem('pokemon_battle_settings', JSON.stringify({
              ...settings,
              ...serverSettings
            }));
          }
        } catch (serverError) {
          console.warn('Could not load settings from server, using local settings:', serverError);
        }
        
        // Initialize sound service with current settings
        soundService.toggleSound(settings.soundEnabled);
        soundService.toggleMusic(settings.musicEnabled);
        
        setError(null);
      } catch (err) {
        console.error('Error loading settings:', err);
        setError('Failed to load settings. Using defaults.');
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Save settings to localStorage and try to save to JSON Server
  const saveSettings = async (newSettings) => {
    try {
      const updatedSettings = {
        ...settings,
        ...newSettings
      };
      
      setSettings(updatedSettings);
      
      // Save to localStorage for persistence
      localStorage.setItem('pokemon_battle_settings', JSON.stringify(updatedSettings));
      
      // Update sound service settings
      if (newSettings.hasOwnProperty('soundEnabled')) {
        soundService.toggleSound(newSettings.soundEnabled);
      }
      
      if (newSettings.hasOwnProperty('musicEnabled')) {
        soundService.toggleMusic(newSettings.musicEnabled);
      }
      
      // Try to save to JSON Server
      try {
        await fetch('http://localhost:3001/settings', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(updatedSettings)
        });
      } catch (serverError) {
        console.warn('Could not save settings to server, saved locally only:', serverError);
      }
      
      return true;
    } catch (err) {
      console.error('Error saving settings:', err);
      return false;
    }
  };

  // Toggle a boolean setting
  const toggleSetting = async (settingName) => {
    if (typeof settings[settingName] === 'boolean') {
      return await saveSettings({
        [settingName]: !settings[settingName]
      });
    }
    return false;
  };

  // Set a specific setting value
  const updateSetting = async (settingName, value) => {
    return await saveSettings({
      [settingName]: value
    });
  };

  // Reset all settings to defaults
  const resetSettings = async () => {
    const defaultSettings = {
      soundEnabled: true,
      musicEnabled: true,
      battleAnimationsEnabled: true,
      difficultyDefault: 'medium',
      theme: 'default',
      pokedexView: 'grid',
      loadingTime: 'normal',
    };
    
    return await saveSettings(defaultSettings);
  };

  const value = {
    settings,
    loading,
    error,
    toggleSetting,
    updateSetting,
    resetSettings
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export default SettingsContext;