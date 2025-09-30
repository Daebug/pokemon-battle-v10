import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, Star, Swords, Zap, Users } from 'lucide-react';
import {  fetchPokemonDetail } from '../services/api';

const Home = () => {
  const [featuredPokemon, setFeaturedPokemon] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getRandomPokemon = async () => {
      try {
        setLoading(true);
        // Get a random Pokémon ID between 1 and 151 (Gen 1)
        const randomId = Math.floor(Math.random() * 151) + 1;
        const pokemon = await fetchPokemonDetail(randomId);
        setFeaturedPokemon(pokemon);
      } catch (error) {
        console.error('Error fetching random Pokémon:', error);
      } finally {
        setLoading(false);
      }
    };

    getRandomPokemon();
  }, []);

  // Features section data
  const features = [
    {
      icon: <Star className="text-yellow-400" size={32} />,
      title: 'Complete Pokédex',
      description: 'Browse through all Pokémon with detailed information about each one.'
    },
    {
      icon: <Users className="text-blue-500" size={32} />,
      title: 'Build Your Teams',
      description: 'Create and manage your own Pokémon teams with up to 6 Pokémon each.'
    },
    {
      icon: <Swords className="text-red-500" size={32} />,
      title: 'Battle System',
      description: 'Challenge AI opponents in single battles or team vs team battles.'
    },
    {
      icon: <Zap className="text-yellow-500" size={32} />,
      title: 'Type Effectiveness',
      description: 'Experience realistic battles with type advantages and special moves.'
    }
  ];

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="pixel-border bg-white rounded-xl overflow-hidden">
        <div className="md:grid md:grid-cols-2 gap-6 p-6">
          <div className="space-y-4">
            <h1 className="game-title text-red-500">Welcome to Poké Battle!</h1>
            <p className="text-lg">
              Experience the thrill of Pokémon battles in this retro-inspired game. 
              Build your team, challenge opponents, and become the ultimate Pokémon master!
            </p>
            <div className="flex space-x-4 pt-4">
              <Link to="/pokedex" className="pokemon-button-primary inline-flex items-center">
                <span>Explore Pokédex</span>
                <ChevronRight size={16} className="ml-1" />
              </Link>
              <Link to="/battle" className="pokemon-button-secondary inline-flex items-center">
                <span>Battle Now</span>
                <Swords size={16} className="ml-1" />
              </Link>
            </div>
          </div>
          
          <div className="mt-6 md:mt-0 flex justify-center items-center">
            {loading ? (
              <div className="animate-pulse bg-gray-200 w-64 h-64 rounded-full"></div>
            ) : featuredPokemon && (
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="relative"
              >
                <img 
                  src={featuredPokemon.sprites.other['official-artwork'].front_default} 
                  alt={featuredPokemon.name}
                  className="w-64 h-64 object-contain"
                />
                <motion.div 
                  initial={{ y: -10 }}
                  animate={{ y: 10 }}
                  transition={{ 
                    repeat: Infinity, 
                    repeatType: "reverse", 
                    duration: 1.5 
                  }}
                  className="absolute bottom-0 left-1/2 transform -translate-x-1/2"
                >
                  <div className="bg-red-500 text-white px-3 py-1 rounded-full font-press-start text-xs">
                    Featured: {featuredPokemon.name.charAt(0).toUpperCase() + featuredPokemon.name.slice(1)}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section>
        <h2 className="section-title text-center mb-8">Game Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="pixel-border bg-white p-6 rounded-xl flex flex-col items-center text-center"
            >
              <div className="mb-4">
                {feature.icon}
              </div>
              <h3 className="font-press-start text-lg mb-2">{feature.title}</h3>
              <p>{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>
      
      {/* Getting Started Section */}
      <section className="pixel-border bg-blue-500 text-white rounded-xl p-6">
        <h2 className="section-title text-center mb-6">Getting Started</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white text-gray-700 bg-opacity-20 p-4 rounded-lg">
            <div className="text-center  text-3xl font-press-start mb-2">1</div>
            <h3 className="text-center font-pixel text-xl mb-2">Explore the Pokédex</h3>
            <p className="text-center">Browse through the Pokédex to discover different Pokémon and their abilities.</p>
          </div>
          <div className="bg-white text-gray-700 bg-opacity-20 p-4 rounded-lg">
            <div className="text-center  text-3xl font-press-start mb-2">2</div>
            <h3 className="text-center font-pixel text-xl mb-2">Build Your Team</h3>
            <p className="text-center">Create a team of up to 6 Pokémon with complementary abilities and types.</p>
          </div>
          <div className="bg-white text-gray-700 bg-opacity-20 p-4 rounded-lg">
            <div className="text-center  text-3xl font-press-start mb-2">3</div>
            <h3 className="text-center font-pixel text-xl mb-2">Battle and Win</h3>
            <p className="text-center">Challenge AI opponents in battles and use strategy to defeat them.</p>
          </div>
        </div>
        <div className="mt-6 text-center">
          <Link to="/pokedex" className="pokemon-button-primary">
            Start Your Journey
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;