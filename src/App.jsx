import { useState } from 'react';
import Calculator from './components/Calculator.jsx';
import AgeCalculator from './components/AgeCalculator.jsx';
import './App.css';

const MODES = [
  { id: 'standard', label: 'Calculator' },
  { id: 'age', label: 'Age Calculator' },
];

function App() {
  const [mode, setMode] = useState('standard');

  return (
    <main className="app-shell">
      <div className="app-container">
        <nav className="mode-tabs" aria-label="Calculator mode">
          {MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`mode-tab ${mode === item.id ? 'mode-tab--active' : ''}`}
              aria-pressed={mode === item.id}
              onClick={() => setMode(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {mode === 'standard' ? <Calculator /> : <AgeCalculator />}
      </div>
    </main>
  );
}

export default App;
