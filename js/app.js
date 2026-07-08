/**
 * app.js
 * Application entry point and orchestrator.
 * Wires up all modules, handles UI events, manages navigation.
 */

import { getState, setState, resetState, subscribe } from './state.js';
import { initPreview, forceRender } from './preview.js';
import { initUploader, clearUpload } from './uploader.js';
import { validateField, displayFieldValidation, clearValidation } from './validation.js';
import { exportPNG, exportPDF } from './exporter.js';
import { TEMPLATES, TOAST_DURATION_MS } from './constants.js';
import { renderThumbnail } from './templates.js';
import { addRipple } from './utils.js';

/* ──────────────────────────────────────────────────────────
   INIT
   ────────────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

function initApp() {
  initNavbar();
  initHeroCTA();
  initEditorTabs();
  initFormFields();
  initImageUploader();
  initTemplateGallery();
  initExportButtons();
  initResetButton();
  initScrollEffects();

  // Start live preview
  const previewEl = document.getElementById('card-preview');
  initPreview(previewEl);

  // Page entrance animation
  document.body.classList.add('loaded');
}

/* ──────────────────────────────────────────────────────────
   NAVBAR
   ────────────────────────────────────────────────────────── */

function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // check on init
}

/* ──────────────────────────────────────────────────────────
   HERO CTA
   ────────────────────────────────────────────────────────── */

function initHeroCTA() {
  const cta = document.getElementById('hero-cta');
  if (!cta) return;

  cta.addEventListener('click', (e) => {
    addRipple(cta, e);
    // Smooth scroll to editor
    const editor = document.getElementById('editor-section');
    if (editor) {
      editor.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

/* ──────────────────────────────────────────────────────────
   EDITOR TABS
   ────────────────────────────────────────────────────────── */

function initEditorTabs() {
  const tabs = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.tab-content');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      tabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
        t.setAttribute('tabindex', '-1');
      });
      panels.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      tab.setAttribute('tabindex', '0');

      const panel = document.getElementById(`tab-${target}`);
      if (panel) panel.classList.add('active');
    });

    // Keyboard navigation
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const allTabs = [...tabs];
        const idx = allTabs.indexOf(tab);
        const next = e.key === 'ArrowRight'
          ? (idx + 1) % allTabs.length
          : (idx - 1 + allTabs.length) % allTabs.length;
        allTabs[next].focus();
        allTabs[next].click();
      }
    });
  });
}

/* ──────────────────────────────────────────────────────────
   FORM FIELDS — Two-way binding with state
   ────────────────────────────────────────────────────────── */

function initFormFields() {
  const inputs = document.querySelectorAll('[data-field]');

  inputs.forEach(input => {
    const field = input.dataset.field;

    // Populate from initial state
    const state = getState();
    if (state[field] !== undefined) {
      input.value = state[field] || '';
    }

    // Update state on input
    input.addEventListener('input', () => {
      setState({ [field]: input.value });
      updateCharCount(input);
    });

    // Validate on blur
    input.addEventListener('blur', () => {
      const result = validateField(field, input.value);
      displayFieldValidation(input, result);
    });

    // Clear error on focus
    input.addEventListener('focus', () => {
      input.classList.remove('error');
    });

    // Initialize char count
    updateCharCount(input);
  });
}

function updateCharCount(input) {
  const maxLen = parseInt(input.dataset.maxlength, 10);
  if (!maxLen) return;

  const countEl = input.parentElement?.querySelector('.char-count')
    || input.closest('.form-group')?.querySelector('.char-count');
  if (!countEl) return;

  const len = input.value.length;
  countEl.textContent = `${len}/${maxLen}`;
  countEl.className = 'char-count' + (len > maxLen * 0.9 ? ' warning' : '') + (len > maxLen ? ' error' : '');
}

/* ──────────────────────────────────────────────────────────
   IMAGE UPLOADER
   ────────────────────────────────────────────────────────── */

function initImageUploader() {
  const zone = document.getElementById('upload-zone');
  const fileInput = document.getElementById('file-input');
  const previewContainer = document.getElementById('upload-preview');

  if (!zone || !fileInput) return;

  initUploader(zone, fileInput, previewContainer, (msg) => {
    showToast('error', 'Upload Failed', msg);
  });
}

/* ──────────────────────────────────────────────────────────
   TEMPLATE GALLERY
   ────────────────────────────────────────────────────────── */

function initTemplateGallery() {
  const grid = document.getElementById('templates-grid');
  if (!grid) return;

  const state = getState();

  TEMPLATES.forEach(template => {
    const card = createTemplateCard(template, template.id === state.template);
    grid.appendChild(card);
  });
}

function createTemplateCard(template, isActive) {
  const card = document.createElement('div');
  card.className = 'template-card' + (isActive ? ' active' : '');
  card.dataset.templateId = template.id;
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', `Select ${template.name} template`);
  card.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  card.title = `${template.name} — ${template.description}`;

  // Thumbnail preview
  const thumbWrapper = document.createElement('div');
  thumbWrapper.className = 'template-card-preview';
  thumbWrapper.style.cssText = 'width:100%;height:100%;overflow:hidden;border-radius:inherit;';

  // Scale the full card into the small thumbnail
  const scaleWrap = document.createElement('div');
  scaleWrap.style.cssText = `
    width: 336px;
    height: 192px;
    transform-origin: top left;
    transform: scale(${1 / 2.5});
    pointer-events: none;
  `;
  scaleWrap.innerHTML = renderThumbnail(template.id);
  thumbWrapper.appendChild(scaleWrap);

  // Thumbnail wrapper with overflow
  const thumbClip = document.createElement('div');
  thumbClip.style.cssText = `
    width: 100%; height: 100%;
    overflow: hidden;
    position: relative;
  `;
  thumbClip.appendChild(thumbWrapper);

  // Check badge
  const check = document.createElement('div');
  check.className = 'template-check';
  check.innerHTML = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
  check.setAttribute('aria-hidden', 'true');

  // Name label
  const name = document.createElement('div');
  name.className = 'template-card-name';
  name.textContent = template.name;

  card.appendChild(thumbClip);
  card.appendChild(check);
  card.appendChild(name);

  // Click handler
  const selectTemplate = () => {
    // Update all cards
    document.querySelectorAll('.template-card').forEach(c => {
      const isThis = c.dataset.templateId === template.id;
      c.classList.toggle('active', isThis);
      c.setAttribute('aria-pressed', isThis ? 'true' : 'false');
    });

    // Update state
    setState({ template: template.id });
  };

  card.addEventListener('click', selectTemplate);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectTemplate();
    }
  });

  return card;
}

/* ──────────────────────────────────────────────────────────
   EXPORT BUTTONS
   ────────────────────────────────────────────────────────── */

function initExportButtons() {
  const pngBtn = document.getElementById('export-png');
  const pdfBtn = document.getElementById('export-pdf');

  if (pngBtn) {
    pngBtn.addEventListener('click', async (e) => {
      addRipple(pngBtn, e);
      await exportPNG(
        () => setExportLoading(pngBtn, true),
        (filename) => {
          setExportLoading(pngBtn, false);
          showToast('success', 'PNG Downloaded!', `Saved as ${filename}`);
        },
        (msg) => {
          setExportLoading(pngBtn, false);
          showToast('error', 'Export Failed', msg);
        }
      );
    });
  }

  if (pdfBtn) {
    pdfBtn.addEventListener('click', async (e) => {
      addRipple(pdfBtn, e);
      await exportPDF(
        () => setExportLoading(pdfBtn, true),
        (filename) => {
          setExportLoading(pdfBtn, false);
          showToast('success', 'PDF Downloaded!', `Saved as ${filename}`);
        },
        (msg) => {
          setExportLoading(pdfBtn, false);
          showToast('error', 'Export Failed', msg);
        }
      );
    });
  }
}

function setExportLoading(btn, loading) {
  btn.classList.toggle('loading', loading);
  const label = btn.querySelector('.btn-label');
  const spinnerEl = btn.querySelector('.export-spinner');

  if (loading) {
    if (!spinnerEl) {
      const s = document.createElement('span');
      s.className = 'spinner export-spinner';
      s.setAttribute('role', 'status');
      s.setAttribute('aria-label', 'Exporting…');
      btn.appendChild(s);
    }
    if (label) label.style.opacity = '0';
    btn.setAttribute('aria-busy', 'true');
  } else {
    const existing = btn.querySelector('.export-spinner');
    if (existing) existing.remove();
    if (label) label.style.opacity = '';
    btn.removeAttribute('aria-busy');
  }
}

/* ──────────────────────────────────────────────────────────
   RESET BUTTON
   ────────────────────────────────────────────────────────── */

function initResetButton() {
  const resetBtn = document.getElementById('reset-btn');
  if (!resetBtn) return;

  resetBtn.addEventListener('click', (e) => {
    addRipple(resetBtn, e);
    handleReset();
  });
}

function handleReset() {
  // Reset state
  resetState();

  // Reset all form inputs
  document.querySelectorAll('[data-field]').forEach(input => {
    const state = getState();
    const field = input.dataset.field;
    input.value = state[field] || '';
    updateCharCount(input);
  });

  // Clear validation
  clearValidation(document.getElementById('editor-section') || document.body);

  // Reset upload UI
  const previewContainer = document.getElementById('upload-preview');
  const uploadZone = document.getElementById('upload-zone');
  if (previewContainer && uploadZone) {
    clearUpload(previewContainer, uploadZone);
  }

  // Reset template selection
  const state = getState();
  document.querySelectorAll('.template-card').forEach(card => {
    const isActive = card.dataset.templateId === state.template;
    card.classList.toggle('active', isActive);
    card.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  showToast('info', 'Reset Complete', 'Your card has been restored to defaults.');
}

/* ──────────────────────────────────────────────────────────
   TOAST NOTIFICATIONS
   ────────────────────────────────────────────────────────── */

const TOAST_ICONS = {
  success: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  error:   `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
  info:    `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
};

/**
 * Shows a toast notification.
 * @param {'success'|'error'|'info'} type
 * @param {string} title
 * @param {string} [message]
 */
export function showToast(type, title, message = '') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.innerHTML = `
    <div class="toast-icon" aria-hidden="true">${TOAST_ICONS[type] || TOAST_ICONS.info}</div>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      ${message ? `<div class="toast-message">${message}</div>` : ''}
    </div>
    <button class="toast-close" aria-label="Dismiss notification" type="button">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>
  `;

  container.appendChild(toast);

  const close = () => {
    toast.classList.add('hiding');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  };

  toast.querySelector('.toast-close').addEventListener('click', close);

  // Auto-dismiss
  const timer = setTimeout(close, TOAST_DURATION_MS);

  // Cancel timer if manually closed
  toast.addEventListener('click', () => clearTimeout(timer), { once: true });
}

/* ──────────────────────────────────────────────────────────
   SCROLL EFFECTS
   ────────────────────────────────────────────────────────── */

function initScrollEffects() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll('.observe-enter').forEach(el => observer.observe(el));
}
