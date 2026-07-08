/**
 * state.js
 * Reactive state store with publish/subscribe pattern.
 * Single source of truth for all card data.
 */

import { DEFAULT_CARD } from './constants.js';

/** @type {Map<string, Set<Function>>} */
const _listeners = new Map();

/** @type {Object} — The current card state */
let _state = structuredClone(DEFAULT_CARD);

/**
 * Returns a shallow copy of the current state.
 * @returns {Object}
 */
export function getState() {
  return { ..._state };
}

/**
 * Updates one or more fields in the state and notifies subscribers.
 * @param {Object} patch — Key/value pairs to merge into state
 */
export function setState(patch) {
  const prev = { ..._state };
  _state = { ..._state, ...patch };

  // Notify field-specific listeners
  for (const key of Object.keys(patch)) {
    if (_state[key] !== prev[key]) {
      _emit(key, _state[key], prev[key]);
    }
  }

  // Always notify wildcard listeners
  _emit('*', _state, prev);
}

/**
 * Resets state to the default card data.
 */
export function resetState() {
  _state = structuredClone(DEFAULT_CARD);
  _emit('*', _state, null);
}

/**
 * Subscribes to state changes.
 * @param {string} key — Field key or '*' for all changes
 * @param {Function} callback — Called with (newValue, prevValue)
 * @returns {Function} Unsubscribe function
 */
export function subscribe(key, callback) {
  if (!_listeners.has(key)) {
    _listeners.set(key, new Set());
  }
  _listeners.get(key).add(callback);

  // Return unsubscribe function
  return () => {
    const set = _listeners.get(key);
    if (set) set.delete(callback);
  };
}

/**
 * Emits an event to all listeners for a given key.
 * @param {string} key
 * @param {*} newValue
 * @param {*} prevValue
 */
function _emit(key, newValue, prevValue) {
  const set = _listeners.get(key);
  if (!set || set.size === 0) return;
  for (const fn of set) {
    try {
      fn(newValue, prevValue);
    } catch (err) {
      console.error(`[State] Listener error for key "${key}":`, err);
    }
  }
}
