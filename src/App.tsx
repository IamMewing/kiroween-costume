import './styles/global.css';
import { AppProvider, useAppContext } from './context/AppContext';
import TaskInput from './components/TaskInput';
import Ledger from './components/Ledger';

// Import dev seeding utility (tree-shaken in production)
if (import.meta.env.DEV) {
  import('./utils/devSeeding');
}

function AppContent() {
  const { state } = useAppContext();

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="wordmark">WAKE</h1>
        <div className="status-bar">
          <span>Unrest: {state.unrest}</span>
          <span>Mood: {state.mood}</span>
        </div>
      </header>
      
      <main className="app-main">
        <TaskInput />
        <Ledger />
      </main>
      
      {/* Dev-only seed button */}
      {import.meta.env.DEV && (
        <div className="dev-tools">
          <details className="dev-tools-panel">
            <summary className="dev-tools-toggle">DEV: Seed Test Data</summary>
            <div className="dev-tools-buttons">
              <button onClick={() => (window as any).seedTestData.calm()}>
                Seed CALM
              </button>
              <button onClick={() => (window as any).seedTestData.uneasy()}>
                Seed UNEASY
              </button>
              <button onClick={() => (window as any).seedTestData.haunted()}>
                Seed HAUNTED
              </button>
              <button onClick={() => (window as any).seedTestData.degradation()}>
                Seed 20 Tasks
              </button>
              <button onClick={() => (window as any).seedTestData.clear()}>
                Clear All
              </button>
            </div>
          </details>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
