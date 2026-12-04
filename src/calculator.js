export const INITIAL_STATE = {
  current: '0',
  previous: null,
  operator: null,
  overwrite: false,
  lastOperator: null,
  lastOperand: null,
  error: false,
};

/**
 * Formats a numeric result while avoiding binary floating-point noise.
 * @param {number} value
 * @returns {string}
 */
export function formatResult(value) {
  if (!Number.isFinite(value)) {
    return 'Error';
  }
  const rounded = Number.parseFloat(value.toPrecision(12));
  if (Object.is(rounded, -0)) {
    return '0';
  }
  return String(rounded);
}

/**
 * Evaluates a binary arithmetic operation.
 * @param {string} left
 * @param {string} right
 * @param {string} operator
 * @returns {string}
 */
export function compute(left, right, operator) {
  const a = Number.parseFloat(left);
  const b = Number.parseFloat(right);
  if (Number.isNaN(a) || Number.isNaN(b)) {
    return 'Error';
  }

  switch (operator) {
    case '+':
      return formatResult(a + b);
    case '-':
      return formatResult(a - b);
    case '×':
      return formatResult(a * b);
    case '÷':
      if (b === 0) return 'Error';
      return formatResult(a / b);
    default:
      return right;
  }
}

/**
 * Formats a numeric string for display with thousands separators on the integer part.
 * @param {string} value
 * @returns {string}
 */
export function formatDisplay(value) {
  if (value === 'Error' || value.includes('e') || value.includes('E')) {
    return value;
  }
  const [intPart, decPart] = value.split('.');
  const isNegative = intPart.startsWith('-');
  const digits = isNegative ? intPart.slice(1) : intPart;
  const formattedInt = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const signedInt = isNegative ? `-${formattedInt}` : formattedInt;
  return decPart !== undefined ? `${signedInt}.${decPart}` : signedInt;
}

/**
 * Pure reducer handling all calculator actions.
 * @param {typeof INITIAL_STATE} state
 * @param {{ type: string, payload?: string }} action
 * @returns {typeof INITIAL_STATE}
 */
export function calculatorReducer(state, action) {
  switch (action.type) {
    case 'CLEAR':
      return { ...INITIAL_STATE };

    case 'INPUT_DIGIT': {
      const digit = action.payload;
      if (state.error || state.overwrite) {
        return {
          ...state,
          current: digit === '.' ? '0.' : digit,
          overwrite: false,
          error: false,
          ...(state.error ? { previous: null, operator: null, lastOperator: null, lastOperand: null } : {}),
        };
      }
      if (digit === '.') {
        if (state.current.includes('.')) return state;
        return { ...state, current: `${state.current}.` };
      }
      if (state.current === '0') {
        return { ...state, current: digit };
      }
      if (state.current === '-0') {
        return { ...state, current: `-${digit}` };
      }
      if (state.current.replace(/[-.]/g, '').length >= 15) {
        return state;
      }
      return { ...state, current: `${state.current}${digit}` };
    }

    case 'BACKSPACE': {
      if (state.error || state.overwrite) {
        return { ...INITIAL_STATE };
      }
      if (state.current.length <= 1 || (state.current.length === 2 && state.current.startsWith('-'))) {
        return { ...state, current: '0' };
      }
      return { ...state, current: state.current.slice(0, -1) };
    }

    case 'TOGGLE_SIGN': {
      if (state.error) return state;
      if (state.current === '0') return state;
      const next = state.current.startsWith('-')
        ? state.current.slice(1)
        : `-${state.current}`;
      return { ...state, current: next, overwrite: false };
    }

    case 'PERCENT': {
      if (state.error) return state;
      const num = Number.parseFloat(state.current);
      if (Number.isNaN(num)) return state;
      const value =
        state.previous !== null && (state.operator === '+' || state.operator === '-')
          ? (Number.parseFloat(state.previous) * num) / 100
          : num / 100;
      return {
        ...state,
        current: formatResult(value),
        overwrite: false,
      };
    }

    case 'CHOOSE_OPERATOR': {
      const nextOp = action.payload;
      if (state.error) {
        return { ...INITIAL_STATE };
      }
      if (state.previous !== null && state.operator !== null && !state.overwrite) {
        const result = compute(state.previous, state.current, state.operator);
        if (result === 'Error') {
          return { ...INITIAL_STATE, current: 'Error', error: true };
        }
        return {
          ...state,
          current: result,
          previous: result,
          operator: nextOp,
          overwrite: true,
          lastOperator: null,
          lastOperand: null,
        };
      }
      return {
        ...state,
        previous: state.current,
        operator: nextOp,
        overwrite: true,
        lastOperator: null,
        lastOperand: null,
      };
    }

    case 'EVALUATE': {
      if (state.error) return state;
      if (state.operator !== null && state.previous !== null) {
        const result = compute(state.previous, state.current, state.operator);
        if (result === 'Error') {
          return { ...INITIAL_STATE, current: 'Error', error: true };
        }
        return {
          ...state,
          current: result,
          previous: null,
          operator: null,
          overwrite: true,
          lastOperator: state.operator,
          lastOperand: state.current,
        };
      }
      if (state.lastOperator !== null && state.lastOperand !== null) {
        const result = compute(state.current, state.lastOperand, state.lastOperator);
        if (result === 'Error') {
          return { ...INITIAL_STATE, current: 'Error', error: true };
        }
        return {
          ...state,
          current: result,
          overwrite: true,
        };
      }
      return state;
    }

    default:
      return state;
  }
}
