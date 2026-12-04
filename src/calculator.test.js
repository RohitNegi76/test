import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INITIAL_STATE,
  calculatorReducer,
  compute,
  formatDisplay,
} from './calculator.js';

function runActions(actions) {
  return actions.reduce(calculatorReducer, INITIAL_STATE);
}

test('compute handles basic arithmetic and division by zero', () => {
  assert.equal(compute('12', '8', '+'), '20');
  assert.equal(compute('12', '8', '-'), '4');
  assert.equal(compute('6', '7', '×'), '42');
  assert.equal(compute('15', '3', '÷'), '5');
  assert.equal(compute('0.1', '0.2', '+'), '0.3');
  assert.equal(compute('9', '0', '÷'), 'Error');
});

test('reducer evaluates chained operations and repeated equals', () => {
  const chained = runActions([
    { type: 'INPUT_DIGIT', payload: '5' },
    { type: 'CHOOSE_OPERATOR', payload: '+' },
    { type: 'INPUT_DIGIT', payload: '3' },
    { type: 'CHOOSE_OPERATOR', payload: '×' },
    { type: 'INPUT_DIGIT', payload: '2' },
    { type: 'EVALUATE' },
  ]);
  assert.equal(chained.current, '16');

  const repeated = calculatorReducer(chained, { type: 'EVALUATE' });
  assert.equal(repeated.current, '32');
});

test('reducer handles clear, backspace, sign toggle, and percent', () => {
  let state = runActions([
    { type: 'INPUT_DIGIT', payload: '2' },
    { type: 'INPUT_DIGIT', payload: '0' },
    { type: 'INPUT_DIGIT', payload: '0' },
    { type: 'TOGGLE_SIGN' },
    { type: 'BACKSPACE' },
  ]);
  assert.equal(state.current, '-20');

  state = calculatorReducer(state, { type: 'PERCENT' });
  assert.equal(state.current, '-0.2');

  state = calculatorReducer(state, { type: 'CLEAR' });
  assert.deepEqual(state, INITIAL_STATE);
});

test('formatDisplay formats thousands without mangling decimals or errors', () => {
  assert.equal(formatDisplay('1234567.89'), '1,234,567.89');
  assert.equal(formatDisplay('-4200'), '-4,200');
  assert.equal(formatDisplay('Error'), 'Error');
  assert.equal(formatDisplay('1e+21'), '1e+21');
});
