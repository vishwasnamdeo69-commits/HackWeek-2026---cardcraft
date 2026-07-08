/**
 * renderer.js
 * Efficient DOM update engine — injects template HTML into the preview container
 * with smooth transition and minimal reflow.
 */

import { renderTemplate } from './templates.js';

/** @type {string|null} — tracks the last rendered template ID */
let _lastTemplateId = null;

/**
 * Updates the card preview DOM with new template HTML.
 * Applies a smooth fade transition on template changes.
 *
 * @param {HTMLElement} previewEl — the #card-preview element
 * @param {Object} state — current card state
 * @param {boolean} [force=false] — if true, forces a full re-render
 */
export function updatePreview(previewEl, state, force = false) {
  if (!previewEl) return;

  const templateChanged = state.template !== _lastTemplateId;

  if (templateChanged && !force) {
    // Smooth template switch: fade out, swap, fade in
    previewEl.classList.add('updating');

    requestAnimationFrame(() => {
      _inject(previewEl, state);

      // Force reflow to ensure transition fires
      void previewEl.offsetHeight;

      previewEl.classList.remove('updating');
      previewEl.classList.add('updated');
      previewEl.classList.add('template-transitioning');

      previewEl.addEventListener('animationend', () => {
        previewEl.classList.remove('updated', 'template-transitioning');
      }, { once: true });
    });
  } else {
    // Instant update (same template, just data changed)
    _inject(previewEl, state);
  }

  _lastTemplateId = state.template;
}

/**
 * Injects the rendered template HTML into the preview element.
 * @param {HTMLElement} previewEl
 * @param {Object} state
 */
function _inject(previewEl, state) {
  const html = renderTemplate(state.template, state);
  previewEl.innerHTML = html;
}
