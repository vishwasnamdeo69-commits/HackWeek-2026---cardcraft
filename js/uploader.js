/**
 * uploader.js
 * Image upload — drag-and-drop + click, FileReader, cropping, preview.
 */

import { setState } from './state.js';
import { fileToDataURL, cropImageToSquare, formatFileSize } from './utils.js';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
const MAX_SIZE_MB = 5;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

/**
 * Initializes the image uploader component.
 * @param {HTMLElement} uploadZoneEl   — the drag-drop zone element
 * @param {HTMLInputElement} fileInputEl — the hidden file input
 * @param {HTMLElement} previewContainerEl — the preview container (shown after upload)
 * @param {Function} onError — callback for user-facing errors
 */
export function initUploader(uploadZoneEl, fileInputEl, previewContainerEl, onError) {
  if (!uploadZoneEl || !fileInputEl) return;

  // ── Click to upload ──
  uploadZoneEl.addEventListener('click', () => fileInputEl.click());
  uploadZoneEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInputEl.click();
    }
  });

  fileInputEl.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file, previewContainerEl, uploadZoneEl, onError);
    // Reset input so the same file can be re-selected
    fileInputEl.value = '';
  });

  // ── Drag & Drop ──
  uploadZoneEl.addEventListener('dragenter', (e) => {
    e.preventDefault();
    uploadZoneEl.classList.add('drag-over');
  });

  uploadZoneEl.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    uploadZoneEl.classList.add('drag-over');
  });

  uploadZoneEl.addEventListener('dragleave', (e) => {
    // Only remove if leaving the zone entirely
    if (!uploadZoneEl.contains(e.relatedTarget)) {
      uploadZoneEl.classList.remove('drag-over');
    }
  });

  uploadZoneEl.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZoneEl.classList.remove('drag-over');
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file, previewContainerEl, uploadZoneEl, onError);
  });

  // ── Remove button ──
  const removeBtn = previewContainerEl?.querySelector('.upload-remove-btn');
  if (removeBtn) {
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      clearUpload(previewContainerEl, uploadZoneEl);
    });
  }
}

/**
 * Handles a selected file: validates, reads, crops, updates state & UI.
 * @param {File} file
 * @param {HTMLElement} previewContainerEl
 * @param {HTMLElement} uploadZoneEl
 * @param {Function} onError
 */
async function handleFile(file, previewContainerEl, uploadZoneEl, onError) {
  // Validate type
  if (!ACCEPTED_TYPES.includes(file.type)) {
    onError?.('Invalid file type. Please upload PNG, JPG, or WEBP.');
    return;
  }

  // Validate size
  if (file.size > MAX_SIZE_BYTES) {
    onError?.(`File too large. Maximum size is ${MAX_SIZE_MB}MB.`);
    return;
  }

  try {
    // Read file
    const dataURL = await fileToDataURL(file);

    // Load image element for cropping
    const img = new Image();
    img.onload = () => {
      const cropped = cropImageToSquare(img, 400);

      // Update state
      setState({ photo: cropped });

      // Update preview UI
      showPreview(previewContainerEl, uploadZoneEl, cropped, file);
    };
    img.onerror = () => onError?.('Failed to load image. Please try another file.');
    img.src = dataURL;
  } catch (err) {
    console.error('[Uploader]', err);
    onError?.('An error occurred while processing the image.');
  }
}

/**
 * Shows the upload preview and hides the upload zone.
 */
function showPreview(previewContainerEl, uploadZoneEl, dataURL, file) {
  if (!previewContainerEl) return;

  const imgEl = previewContainerEl.querySelector('.upload-preview-img');
  const nameEl = previewContainerEl.querySelector('.upload-preview-name');
  const sizeEl = previewContainerEl.querySelector('.upload-preview-size');

  if (imgEl) {
    imgEl.src = dataURL;
    imgEl.alt = 'Profile photo preview';
  }
  if (nameEl) nameEl.textContent = file.name;
  if (sizeEl) sizeEl.textContent = formatFileSize(file.size);

  uploadZoneEl.style.display = 'none';
  previewContainerEl.classList.add('visible');
}

/**
 * Clears the upload: resets state and shows the upload zone again.
 */
export function clearUpload(previewContainerEl, uploadZoneEl) {
  setState({ photo: null });

  if (previewContainerEl) {
    previewContainerEl.classList.remove('visible');
    const imgEl = previewContainerEl.querySelector('.upload-preview-img');
    if (imgEl) imgEl.src = '';
  }

  if (uploadZoneEl) {
    uploadZoneEl.style.display = '';
  }
}
