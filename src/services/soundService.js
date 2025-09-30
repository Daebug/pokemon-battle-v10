// Sound effect URLs - using placeholders for now
// In a real implementation, you would host these sound files or use a sound library
const SOUND_EFFECTS = {
    buttonClick: '/sounds/button-click.mp3',
    menuOpen: '/sounds/menu-open.mp3',
    battleStart: '/sounds/battle-start.mp3',
    attackNormal: '/sounds/attack-normal.mp3',
    attackSpecial: '/sounds/attack-special.mp3',
    superEffective: '/sounds/super-effective.mp3',
    notEffective: '/sounds/not-effective.mp3',
    criticalHit: '/sounds/critical-hit.mp3',
    faint: '/sounds/faint.mp3',
    victory: '/sounds/victory.mp3',
    defeat: '/sounds/defeat.mp3',
    switchPokemon: '/sounds/switch-pokemon.mp3',
    fireAttack: '/sounds/fire-attack.mp3',
    waterAttack: '/sounds/water-attack.mp3',
    electricAttack: '/sounds/electric-attack.mp3',
    grassAttack: '/sounds/grass-attack.mp3',
    psychicAttack: '/sounds/psychic-attack.mp3',
    rockAttack: '/sounds/rock-attack.mp3',
    groundAttack: '/sounds/ground-attack.mp3',
    poisonAttack: '/sounds/poison-attack.mp3',
    flyingAttack: '/sounds/flying-attack.mp3',
    ghostAttack: '/sounds/ghost-attack.mp3',
    dragonAttack: '/sounds/dragon-attack.mp3',
    bugAttack: '/sounds/bug-attack.mp3',
  };
  
  const BACKGROUND_MUSIC = {
    titleScreen: '/music/title-screen.mp3',
    pokedexBrowse: '/music/pokedex-browse.mp3',
    battleNormal: '/music/battle-normal.mp3',
    battleGym: '/music/battle-gym.mp3',
    victory: '/music/victory.mp3',
    teamBuilder: '/music/team-builder.mp3',
  };
  
  // Cache for audio objects to avoid recreating them
  const audioCache = new Map();
  
  // Local storage key for settings
  const SETTINGS_KEY = 'pokemon_battle_sound_settings';
  
  // Default settings
  let settings = {
    soundEnabled: true,
    musicEnabled: true,
    volume: 0.7,
    musicVolume: 0.5,
  };
  
  // Current background music track
  let currentMusic = null;
  
  // Initialize settings from local storage
  const initSettings = () => {
    const storedSettings = localStorage.getItem(SETTINGS_KEY);
    if (storedSettings) {
      try {
        const parsedSettings = JSON.parse(storedSettings);
        settings = { ...settings, ...parsedSettings };
      } catch (error) {
        console.error('Error parsing sound settings:', error);
      }
    }
  };
  
  // Save settings to local storage
  const saveSettings = () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  };
  
  // Load audio and cache it
  const loadAudio = (url) => {
    if (audioCache.has(url)) {
      return audioCache.get(url);
    }
    
    const audio = new Audio(url);
    audioCache.set(url, audio);
    return audio;
  };
  
  // Play a sound effect
  const playSound = (soundName) => {
    if (!settings.soundEnabled) return;
    
    const soundUrl = SOUND_EFFECTS[soundName];
    if (!soundUrl) {
      console.warn(`Sound "${soundName}" not found`);
      return;
    }
    
    try {
      const audio = loadAudio(soundUrl);
      audio.volume = settings.volume;
      audio.currentTime = 0;
      audio.play().catch(error => {
        // This often happens due to browser autoplay policies
        console.warn(`Could not play sound ${soundName}:`, error);
      });
    } catch (error) {
      console.error(`Error playing sound ${soundName}:`, error);
    }
  };
  
  // Play background music
  const playMusic = (musicName) => {
    if (!settings.musicEnabled) return;
    
    stopMusic();
    
    const musicUrl = BACKGROUND_MUSIC[musicName];
    if (!musicUrl) {
      console.warn(`Music "${musicName}" not found`);
      return;
    }
    
    try {
      currentMusic = loadAudio(musicUrl);
      currentMusic.volume = settings.musicVolume;
      currentMusic.loop = true;
      currentMusic.play().catch(error => {
        // This often happens due to browser autoplay policies
        console.warn(`Could not play music ${musicName}:`, error);
      });
    } catch (error) {
      console.error(`Error playing music ${musicName}:`, error);
    }
  };
  
  // Stop the currently playing music
  const stopMusic = () => {
    if (currentMusic) {
      currentMusic.pause();
      currentMusic.currentTime = 0;
      currentMusic = null;
    }
  };
  
  // Get the type-specific attack sound
  const getAttackSoundByType = (type) => {
    const specificSound = `${type.toLowerCase()}Attack`;
    return SOUND_EFFECTS[specificSound] ? specificSound : 'attackNormal';
  };
  
  // Toggle sound on/off
  const toggleSound = (enabled = null) => {
    if (enabled === null) {
      settings.soundEnabled = !settings.soundEnabled;
    } else {
      settings.soundEnabled = enabled;
    }
    saveSettings();
    return settings.soundEnabled;
  };
  
  // Toggle music on/off
  const toggleMusic = (enabled = null) => {
    if (enabled === null) {
      settings.musicEnabled = !settings.musicEnabled;
    } else {
      settings.musicEnabled = enabled;
    }
    
    if (!settings.musicEnabled && currentMusic) {
      stopMusic();
    }
    
    saveSettings();
    return settings.musicEnabled;
  };
  
  // Set volume for sound effects
  const setSoundVolume = (volume) => {
    settings.volume = Math.max(0, Math.min(1, volume));
    saveSettings();
    return settings.volume;
  };
  
  // Set volume for music
  const setMusicVolume = (volume) => {
    settings.musicVolume = Math.max(0, Math.min(1, volume));
    if (currentMusic) {
      currentMusic.volume = settings.musicVolume;
    }
    saveSettings();
    return settings.musicVolume;
  };
  
  // Get the current settings
  const getSettings = () => {
    return { ...settings };
  };
  
  // Initialize settings when this module is loaded
  initSettings();
  
  export default {
    playSound,
    playMusic,
    stopMusic,
    getAttackSoundByType,
    toggleSound,
    toggleMusic,
    setSoundVolume,
    setMusicVolume,
    getSettings,
  };