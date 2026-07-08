/**
 * preview.js
 * Live preview orchestration.
 * Subscribes to state changes and triggers debounced preview updates.
 */

import { subscribe, getState } from './state.js';
import { updatePreview } from './renderer.js';
import { debounce } from './utils.js';
import { PREVIEW_DEBOUNCE_MS } from './constants.js';

/** @type {HTMLElement|null} */
let _previewEl = null;

/** Debounced render function */
const _debouncedRender = debounce(_render, PREVIEW_DEBOUNCE_MS);

/**
 * Initializes the live preview system.
 * Must be called once with the preview DOM element.
 *
 * @param {HTMLElement} previewEl — the #card-preview element
 */
export function initPreview(previewEl) {
  _previewEl = previewEl;

  // Initial render with current state
  _render();

  // Subscribe to all state changes
  subscribe('*', () => {
    _debouncedRender();
  });
}

/**
 * Forces an immediate re-render (bypasses debounce).
 * Used after template changes for instant feedback.
 */
export function forceRender() {
  _render();
}

/**
 * Performs the actual render.
 */
function _render() {
  if (!_previewEl) return;
  const state = getState();
  updatePreview(_previewEl, state);
}
