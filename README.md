# Pokémon Battle

A retro-inspired Pokémon battle simulator built with React, featuring turn-based combat, team management, and a complete Pokédex browser.

## Features

### Core Features
- **Complete Pokédex Browser**: Browse and search through all Pokémon with detailed information including stats, types, abilities, and evolution chains
- **Favorites System**: Save your favorite Pokémon for quick access
- **Team Builder**: Create and manage custom teams with up to 6 Pokémon per team
- **Battle System**:
  - Single battles (1v1)
  - Team battles (team vs team)
  - AI opponent with randomized Pokémon
- **Type Effectiveness**: Realistic damage calculations based on Pokémon type matchups
- **Battle History**: Track all your previous battles with detailed logs
- **Settings**: Customize sound effects and battle animations

### Additional Features
- Responsive design with mobile support
- Animated battle sequences using Framer Motion
- Type-based filtering and searching
- Pagination for Pokédex browsing
- Detailed Pokémon information including moves, stats, and evolutions
- Battle log system tracking all actions
- Critical hit mechanics
- Real-time HP tracking

## Tech Stack

### Frontend
- **React 19.0.0** - UI library
- **React Router DOM 7.5.1** - Client-side routing
- **Vite 6.3.1** - Build tool and dev server
- **Tailwind CSS 4.1.4** - Utility-first CSS framework
- **Framer Motion 12.7.4** - Animation library

### Icons & UI
- **Lucide React 0.501.0** - Icon library
- **React Icons 5.5.0** - Additional icon set

### API & Data
- **Axios 1.8.4** - HTTP client
- **JSON Server 1.0.0-beta.3** - Mock REST API for local data storage
- **PokeAPI** - External API for Pokémon data

## Prerequisites

- Node.js (v14 or higher recommended)
- npm or yarn package manager

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

## Running the Application

The application requires two servers to run simultaneously:

### 1. Start the JSON Server (Backend)
```bash
npm run server
```
This starts the JSON Server on `http://localhost:3001` for managing favorites, teams, and battle history.

### 2. Start the Development Server (Frontend)
```bash
npm run dev
```
This starts the Vite development server (typically on `http://localhost:5173`).

### Alternative: Run Both Servers
Open two terminal windows and run each command in separate terminals.

## Project Structure

```
src/
├── components/
│   ├── battle/          # Battle system components
│   │   ├── BattleControls.jsx
│   │   ├── SingleBattle.jsx
│   │   └── TeamBattle.jsx
│   ├── guide/           # Game guide component
│   │   └── GameGuide.jsx
│   ├── layout/          # Layout wrapper
│   │   └── Layout.jsx
│   ├── pokedex/         # Pokédex browser components
│   │   ├── Pagination.jsx
│   │   ├── PokemonCard.jsx
│   │   ├── Pokedex.jsx
│   │   └── SearchFilter.jsx
│   ├── pokemon/         # Pokemon detail components
│   │   ├── PokemonEvolution.jsx
│   │   ├── PokemonMoves.jsx
│   │   └── PokemonStats.jsx
│   ├── teams/           # Team management components
│   │   ├── TeamCard.jsx
│   │   ├── TeamCreator.jsx
│   │   └── TeamList.jsx
│   └── ui/              # Reusable UI components
│       └── ResponsiveModal.jsx
├── contexts/            # React Context providers
│   ├── BattleContext.jsx
│   ├── FavoritesContext.jsx
│   ├── SettingsContext.jsx
│   └── TeamsContext.jsx
├── pages/               # Page components
│   ├── BattlePage.jsx
│   ├── FavoritesPage.jsx
│   ├── HistoryPage.jsx
│   ├── Home.jsx
│   ├── PokedexPage.jsx
│   ├── PokemonDetailPage.jsx
│   ├── SettingsPage.jsx
│   └── TeamsPage.jsx
├── services/            # API services
│   ├── api.js
│   └── soundService.js
├── utils/               # Utility functions
│   ├── battleUtils.js
│   ├── pokemonUtils.js
│   └── typeEffectiveness.js
├── App.jsx              # Main app component with routing
└── main.jsx             # Entry point
```

## Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run server` - Start JSON Server on port 3001

## Data Storage

The application uses JSON Server to persist data locally in `db.json`:

- **Favorites**: Stores user's favorite Pokémon
- **Teams**: Stores custom teams created by the user
- **History**: Stores battle records with complete logs

## API Integration

The application integrates with two APIs:

1. **PokeAPI** (`https://pokeapi.co/api/v2`): External API for Pokémon data
   - Pokémon details (stats, sprites, types, moves)
   - Evolution chains
   - Type information

2. **JSON Server** (`http://localhost:3001`): Local mock API for:
   - Favorites management
   - Team management
   - Battle history

## Battle System

### Single Battle
- Select one Pokémon to battle against a random AI opponent
- Turn-based combat with move selection
- Type effectiveness affects damage
- Critical hits possible (random chance)
- Battle ends when one Pokémon faints

### Team Battle
- Battle with a team of up to 6 Pokémon
- AI generates a random team
- Switch between Pokémon during battle
- Strategic gameplay with type advantages
- Battle continues until all Pokémon on one team faint

### Damage Calculation
- Base damage from Pokémon attack stats
- Type effectiveness multiplier (2x, 0.5x, 0.25x)
- Random damage variance
- Critical hit chance

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile responsive design

## Development

Built with:
- ESLint for code quality
- Vite for fast development and optimized builds
- React strict mode enabled
- Hot module replacement (HMR)

## Credits

This project uses the [PokeAPI](https://pokeapi.co/) for Pokémon data and assets. All Pokémon content is owned by Nintendo, Game Freak, and The Pokémon Company.

## License

This project is for educational purposes only.