/**
 * exporter.js
 * PNG and PDF export via html2canvas and jsPDF.
 * Shows loading overlay and success/error toast.
 */

import { getState } from './state.js';
import { renderTemplate } from './templates.js';
import { EXPORT } from './constants.js';

/**
 * Downloads the current card as a high-resolution PNG.
 *
 * @param {Function} onStart   — called when export begins (show loading)
 * @param {Function} onSuccess — called with (filename) on success
 * @param {Function} onError   — called with (message) on failure
 */
export async function exportPNG(onStart, onSuccess, onError) {
  onStart?.();

  try {
    const state = getState();
    const el = await _createOffscreenCard(state);

    // Capture with html2canvas
    const canvas = await html2canvas(el, {
      scale: EXPORT.scale,
      useCORS: true,
      allowTaint: true,
      backgroundColor: null,
      logging: false,
      width: el.offsetWidth,
      height: el.offsetHeight,
    });

    // Download
    const filename = _buildFilename(state.name, 'png');
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();

    // Cleanup
    document.body.removeChild(el);
    onSuccess?.(filename);
  } catch (err) {
    console.error('[Exporter PNG]', err);
    onError?.('Failed to export PNG. Please try again.');
  }
}

/**
 * Downloads the current card as a PDF.
 *
 * @param {Function} onStart
 * @param {Function} onSuccess
 * @param {Function} onError
 */
export async function exportPDF(onStart, onSuccess, onError) {
  onStart?.();

  try {
    const state = getState();
    const el = await _createOffscreenCard(state);

    // Capture
    const canvas = await html2canvas(el, {
      scale: EXPORT.scale,
      useCORS: true,
      allowTaint: true,
      backgroundColor: null,
      logging: false,
      width: el.offsetWidth,
      height: el.offsetHeight,
    });

    // Build PDF
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: EXPORT.pdfOrientation,
      unit: 'mm',
      format: [EXPORT.cardWidthMM, EXPORT.cardHeightMM],
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    pdf.addImage(imgData, 'JPEG', 0, 0, EXPORT.cardWidthMM, EXPORT.cardHeightMM);

    const filename = _buildFilename(state.name, 'pdf');
    pdf.save(filename);

    // Cleanup
    document.body.removeChild(el);
    onSuccess?.(filename);
  } catch (err) {
    console.error('[Exporter PDF]', err);
    onError?.('Failed to export PDF. Please try again.');
  }
}

/**
 * Creates an off-screen card element at the correct pixel dimensions
 * for high-quality export, renders the template HTML into it,
 * appends to body (needed for html2canvas), and returns it.
 *
 * @param {Object} state
 * @returns {Promise<HTMLElement>}
 */
async function _createOffscreenCard(state) {
  // Standard business card: 3.5" × 2" at 96 DPI = 336 × 192 px
  const W = 336;
  const H = 192;

  const el = document.createElement('div');
  el.style.cssText = `
    position: fixed;
    top: -9999px;
    left: -9999px;
    width: ${W}px;
    height: ${H}px;
    overflow: hidden;
    border-radius: 0;
    font-family: 'Inter', -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
    z-index: -1;
  `;

  el.innerHTML = renderTemplate(state.template, state);
  document.body.appendChild(el);

  // Wait for images (profile photo) to load
  await _waitForImages(el);

  // Give fonts/CSS a frame to settle
  await new Promise(r => requestAnimationFrame(r));
  await new Promise(r => setTimeout(r, 50));

  return el;
}

/**
 * Waits for all img elements inside a container to finish loading.
 * @param {HTMLElement} container
 * @returns {Promise<void>}
 */
function _waitForImages(container) {
  const images = [...container.querySelectorAll('img')];
  if (images.length === 0) return Promise.resolve();

  const promises = images.map(img => {
    if (img.complete) return Promise.resolve();
    return new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve; // Don't block export on broken images
    });
  });

  return Promise.all(promises);
}

/**
 * Builds a sanitized filename from the card owner's name.
 * @param {string} name
 * @param {'png'|'pdf'} ext
 * @returns {string}
 */
function _buildFilename(name, ext) {
  const sanitized = (name || 'card')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${sanitized}-business-card.${ext}`;
}
