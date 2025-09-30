import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { FavoritesProvider } from './contexts/FavoritesContext';
import { TeamsProvider } from './contexts/TeamsContext';
import { BattleProvider } from './contexts/BattleContext';
import { SettingsProvider } from './contexts/SettingsContext';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import PokedexPage from './pages/PokedexPage';
import PokemonDetailPage from './pages/PokemonDetailPage';
import FavoritesPage from './pages/FavoritesPage';
import TeamsPage from './pages/TeamsPage';
import BattlePage from './pages/BattlePage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';

function App() {
  return (
    <Router>
      <SettingsProvider>
        <FavoritesProvider>
          <TeamsProvider>
            <BattleProvider>
              <Layout>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/pokedex" element={<PokedexPage />} />
                  <Route path="/pokemon/:id" element={<PokemonDetailPage />} />
                  <Route path="/favorites" element={<FavoritesPage />} />
                  <Route path="/teams" element={<TeamsPage />} />
                  <Route path="/battle" element={<BattlePage />} />
                  <Route path="/history" element={<HistoryPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Routes>
              </Layout>
            </BattleProvider>
          </TeamsProvider>
        </FavoritesProvider>
      </SettingsProvider>
    </Router>
  );
}

export default App;