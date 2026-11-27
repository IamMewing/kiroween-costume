import './styles/global.css';
import { AppProvider } from './context/AppContext';
import Scene from './components/Scene';

// Import dev seeding utility (tree-shaken in production)
if (import.meta.env.DEV) {
  import('./utils/devSeeding');
}

function App() {
  return (
    <AppProvider>
      <Scene />
    </AppProvider>
  );
}

export default App;
