// Format the Pokémon ID to be displayed with leading zeros (e.g., #001, #025)
export const formatPokemonId = (id) => {
    return `#${String(id).padStart(3, '0')}`;
  };
  
  // Capitalize the first letter of a string
  export const capitalize = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };
  
  // Format Pokémon name (e.g., "mr-mime" to "Mr. Mime")
  export const formatPokemonName = (name) => {
    if (!name) return '';
    return name
      .split('-')
      .map(word => capitalize(word))
      .join(' ');
  };
  
  // Get Pokémon sprite URL (default or shiny)
  export const getPokemonSprite = (pokemon, shiny = false) => {
    if (!pokemon) return '';
    
    // For the main sprite
    if (shiny) {
      return pokemon.sprites.front_shiny || 
             pokemon.sprites.other['official-artwork'].front_shiny ||
             '/placeholder-pokemon.png';
    }
    
    return pokemon.sprites.front_default || 
           pokemon.sprites.other['official-artwork'].front_default ||
           '/placeholder-pokemon.png';
  };
  
  // Get Pokémon artwork URL
  export const getPokemonArtwork = (pokemon, shiny = false) => {
    if (!pokemon) return '';
    
    if (shiny) {
      return pokemon.sprites.other['official-artwork'].front_shiny || 
             pokemon.sprites.front_shiny ||
             '/placeholder-pokemon.png';
    }
    
    return pokemon.sprites.other['official-artwork'].front_default || 
           pokemon.sprites.front_default ||
           '/placeholder-pokemon.png';
  };
  
  // Get color based on Pokémon type
  export const getTypeColor = (type) => {
    const typeColors = {
      normal: '#A8A878',
      fire: '#F08030',
      water: '#6890F0',
      electric: '#F8D030',
      grass: '#78C850',
      ice: '#98D8D8',
      fighting: '#C03028',
      poison: '#A040A0',
      ground: '#E0C068',
      flying: '#A890F0',
      psychic: '#F85888',
      bug: '#A8B820',
      rock: '#B8A038',
      ghost: '#705898',
      dragon: '#7038F8',
      dark: '#705848',
      steel: '#B8B8D0',
      fairy: '#EE99AC',
    };
    
    return typeColors[type.toLowerCase()] || '#888888';
  };
  
  // Format stat name (e.g., "special-attack" to "Sp. Atk")
  export const formatStatName = (statName) => {
    const statMap = {
      'hp': 'HP',
      'attack': 'Attack',
      'defense': 'Defense',
      'special-attack': 'Sp. Atk',
      'special-defense': 'Sp. Def',
      'speed': 'Speed'
    };
    
    return statMap[statName] || capitalize(statName);
  };
  
  // Calculate stat color based on value
  export const getStatColor = (value) => {
    if (value < 50) return 'bg-red-500';
    if (value < 80) return 'bg-yellow-500';
    if (value < 120) return 'bg-green-500';
    return 'bg-blue-500';
  };
  
  // Calculate stat percentage for progress bars (max stat value is typically around 255)
  export const calculateStatPercentage = (value) => {
    return Math.min(100, Math.round((value / 255) * 100));
  };
  
  // Extract evolution chain data
  export const parseEvolutionChain = (evolutionChain) => {
    if (!evolutionChain) return [];
    
    const evoChain = [];
    let currentEvo = evolutionChain.chain;
    
    do {
      const speciesName = currentEvo.species.name;
      const speciesUrl = currentEvo.species.url;
      const id = speciesUrl.split('/').filter(Boolean).pop();
      
      const evolutionDetails = currentEvo.evolution_details[0] || {};
      
      evoChain.push({
        id,
        name: speciesName,
        min_level: evolutionDetails.min_level,
        trigger: evolutionDetails.trigger?.name,
        item: evolutionDetails.item?.name,
        min_happiness: evolutionDetails.min_happiness,
        min_affection: evolutionDetails.min_affection,
        time_of_day: evolutionDetails.time_of_day,
        known_move: evolutionDetails.known_move?.name,
        held_item: evolutionDetails.held_item?.name,
      });
      
      currentEvo = currentEvo.evolves_to[0];
    } while (currentEvo && currentEvo.hasOwnProperty('evolves_to'));
    
    return evoChain;
  };
  
  // Filter Pokémon by type
  export const filterPokemonsByType = (pokemons, type) => {
    if (!type) return pokemons;
    
    return pokemons.filter(pokemon => 
      pokemon.types.some(t => t.type.name.toLowerCase() === type.toLowerCase())
    );
  };
  
  // Filter Pokémon by name
  export const filterPokemonsByName = (pokemons, name) => {
    if (!name) return pokemons;
    
    const searchTerm = name.toLowerCase();
    return pokemons.filter(pokemon => 
      pokemon.name.toLowerCase().includes(searchTerm) ||
      String(pokemon.id).includes(searchTerm)
    );
  };
  
  // Extract only the necessary data from a Pokémon object
  export const simplifyPokemonData = (pokemon) => {
    return {
      id: pokemon.id,
      name: pokemon.name,
      types: pokemon.types.map(t => t.type.name),
      stats: pokemon.stats.reduce((acc, stat) => {
        acc[stat.stat.name] = stat.base_stat;
        return acc;
      }, {}),
      abilities: pokemon.abilities.map(a => a.ability.name),
      height: pokemon.height,
      weight: pokemon.weight,
      sprites: {
        front_default: pokemon.sprites.front_default,
        front_shiny: pokemon.sprites.front_shiny,
        artwork: pokemon.sprites.other['official-artwork'].front_default,
        artwork_shiny: pokemon.sprites.other['official-artwork'].front_shiny,
      },
      moves: pokemon.moves.slice(0, 4).map(m => m.move.name), // Just take the first 4 moves
    };
  };