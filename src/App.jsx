import { useEffect, useReducer } from 'react';
import {
  INITIAL_STATE,
  calculatorReducer,
  formatDisplay,
} from './calculator.js';
import './App.css';

const KEY_ROWS = [
  [
    { label: 'AC', action: { type: 'CLEAR' }, variant: 'utility' },
    { label: '+/-', action: { type: 'TOGGLE_SIGN' }, variant: 'utility' },
    { label: '%', action: { type: 'PERCENT' }, variant: 'utility' },
    { label: '÷', action: { type: 'CHOOSE_OPERATOR', payload: '÷' }, variant: 'operator' },
  ],
  [
    { label: '7', action: { type: 'INPUT_DIGIT', payload: '7' }, variant: 'digit' },
    { label: '8', action: { type: 'INPUT_DIGIT', payload: '8' }, variant: 'digit' },
    { label: '9', action: { type: 'INPUT_DIGIT', payload: '9' }, variant: 'digit' },
    { label: '×', action: { type: 'CHOOSE_OPERATOR', payload: '×' }, variant: 'operator' },
  ],
  [
    { label: '4', action: { type: 'INPUT_DIGIT', payload: '4' }, variant: 'digit' },
    { label: '5', action: { type: 'INPUT_DIGIT', payload: '5' }, variant: 'digit' },
    { label: '6', action: { type: 'INPUT_DIGIT', payload: '6' }, variant: 'digit' },
    { label: '-', action: { type: 'CHOOSE_OPERATOR', payload: '-' }, variant: 'operator' },
  ],
  [
    { label: '1', action: { type: 'INPUT_DIGIT', payload: '1' }, variant: 'digit' },
    { label: '2', action: { type: 'INPUT_DIGIT', payload: '2' }, variant: 'digit' },
    { label: '3', action: { type: 'INPUT_DIGIT', payload: '3' }, variant: 'digit' },
    { label: '+', action: { type: 'CHOOSE_OPERATOR', payload: '+' }, variant: 'operator' },
  ],
  [
    { label: '0', action: { type: 'INPUT_DIGIT', payload: '0' }, variant: 'digit', span: 2 },
    { label: '.', action: { type: 'INPUT_DIGIT', payload: '.' }, variant: 'digit' },
    { label: '=', action: { type: 'EVALUATE' }, variant: 'equals' },
  ],
];

const KEYBOARD_MAP = {
  '+': { type: 'CHOOSE_OPERATOR', payload: '+' },
  '-': { type: 'CHOOSE_OPERATOR', payload: '-' },
  '*': { type: 'CHOOSE_OPERATOR', payload: '×' },
  '/': { type: 'CHOOSE_OPERATOR', payload: '÷' },
  '%': { type: 'PERCENT' },
  Enter: { type: 'EVALUATE' },
  '=': { type: 'EVALUATE' },
  Backspace: { type: 'BACKSPACE' },
  Escape: { type: 'CLEAR' },
  Delete: { type: 'CLEAR' },
};

function App() {
  const [state, dispatch] = useReducer(calculatorReducer, INITIAL_STATE);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (/^[0-9.]$/.test(event.key)) {
        event.preventDefault();
        dispatch({ type: 'INPUT_DIGIT', payload: event.key });
        return;
      }

      const mappedAction = KEYBOARD_MAP[event.key];
      if (mappedAction) {
        event.preventDefault();
        dispatch(mappedAction);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const expressionText =
    state.previous !== null && state.operator !== null
      ? `${formatDisplay(state.previous)} ${state.operator}`
      : state.lastOperator !== null && state.lastOperand !== null
        ? `${state.lastOperator} ${formatDisplay(state.lastOperand)}`
        : '';

  const displayText = formatDisplay(state.current);
  const isCompactDisplay = displayText.length > 10;

  return (
    <main className="app-shell">
      <section className="calculator" aria-label="Calculator">
        <header className="calculator-header">
          <span className="calculator-title">Calculator</span>
          <button
            type="button"
            className="backspace-btn"
            onClick={() => dispatch({ type: 'BACKSPACE' })}
            aria-label="Backspace"
            title="Backspace (DEL)"
          >
            DEL
          </button>
        </header>

        <div className="display" role="status" aria-live="polite">
          <div className="expression" title={expressionText}>
            {expressionText || '\u00A0'}
          </div>
          <div
            className={`result ${isCompactDisplay ? 'result--compact' : ''} ${state.error ? 'result--error' : ''}`}
          >
            {displayText}
          </div>
        </div>

        <div className="keypad">
          {KEY_ROWS.flat().map((key) => {
            const isActiveOperator =
              key.variant === 'operator' &&
              state.operator === key.action.payload &&
              state.overwrite;

            return (
              <button
                key={key.label}
                type="button"
                className={[
                  'key',
                  `key--${key.variant}`,
                  key.span === 2 ? 'key--wide' : '',
                  isActiveOperator ? 'key--active' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => dispatch(key.action)}
              >
                {key.label}
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}

export default App;
