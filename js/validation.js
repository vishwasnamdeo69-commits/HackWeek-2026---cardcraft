/**
 * validation.js
 * Field validation with elegant inline error display.
 */

import { VALIDATION } from './constants.js';

/**
 * Validates a single field value.
 * @param {string} fieldName — e.g. 'email', 'phone', 'website'
 * @param {string} value
 * @returns {{ valid: boolean, message: string }}
 */
export function validateField(fieldName, value) {
  const trimmed = (value || '').trim();

  switch (fieldName) {
    case 'name':
      if (!trimmed) return { valid: false, message: 'Name is required.' };
      if (trimmed.length < 2) return { valid: false, message: 'Name must be at least 2 characters.' };
      if (trimmed.length > 60) return { valid: false, message: 'Name must be under 60 characters.' };
      break;

    case 'email':
      if (trimmed && !VALIDATION.email.test(trimmed)) {
        return { valid: false, message: 'Please enter a valid email address.' };
      }
      break;

    case 'phone':
      if (trimmed && !VALIDATION.phone.test(trimmed)) {
        return { valid: false, message: 'Please enter a valid phone number.' };
      }
      break;

    case 'website':
    case 'portfolio':
    case 'linkedin':
    case 'github':
    case 'twitter':
    case 'instagram':
      if (trimmed && !VALIDATION.website.test(trimmed)) {
        return { valid: false, message: 'Please enter a valid URL.' };
      }
      break;

    case 'bio':
      if (trimmed.length > 160) {
        return { valid: false, message: `Bio must be under 160 characters (${trimmed.length}/160).` };
      }
      break;
  }

  return { valid: true, message: '' };
}

/**
 * Shows or hides an inline validation error for an input.
 * @param {HTMLInputElement|HTMLTextAreaElement} inputEl
 * @param {{ valid: boolean, message: string }} result
 */
export function displayFieldValidation(inputEl, result) {
  const wrapper = inputEl.closest('.form-group') || inputEl.parentElement;
  if (!wrapper) return;

  let errorEl = wrapper.querySelector('.field-error');
  if (!errorEl) {
    errorEl = document.createElement('span');
    errorEl.className = 'field-error';
    errorEl.setAttribute('role', 'alert');
    errorEl.setAttribute('aria-live', 'polite');
    wrapper.appendChild(errorEl);
  }

  if (!result.valid && result.message) {
    inputEl.classList.add('error');
    inputEl.classList.remove('success');
    errorEl.textContent = result.message;
    errorEl.classList.add('visible');
    inputEl.setAttribute('aria-invalid', 'true');
    inputEl.setAttribute('aria-describedby', errorEl.id || generateErrorId(errorEl));
  } else {
    inputEl.classList.remove('error');
    if (inputEl.value.trim()) {
      inputEl.classList.add('success');
    } else {
      inputEl.classList.remove('success');
    }
    errorEl.classList.remove('visible');
    errorEl.textContent = '';
    inputEl.removeAttribute('aria-invalid');
    inputEl.removeAttribute('aria-describedby');
  }
}

/**
 * Generates and assigns a unique ID to the error element.
 * @param {HTMLElement} el
 * @returns {string}
 */
function generateErrorId(el) {
  const id = `err-${Math.random().toString(36).slice(2, 7)}`;
  el.id = id;
  return id;
}

/**
 * Validates the entire form and returns whether it's valid.
 * Shows inline errors for all invalid fields.
 * @param {HTMLFormElement} formEl
 * @returns {boolean}
 */
export function validateForm(formEl) {
  const inputs = formEl.querySelectorAll('[data-field]');
  let allValid = true;

  for (const input of inputs) {
    const fieldName = input.dataset.field;
    const result = validateField(fieldName, input.value);
    displayFieldValidation(input, result);
    if (!result.valid) allValid = false;
  }

  return allValid;
}

/**
 * Clears all validation state from a form.
 * @param {HTMLElement} container
 */
export function clearValidation(container) {
  const inputs = container.querySelectorAll('.form-input');
  const errors = container.querySelectorAll('.field-error');

  for (const input of inputs) {
    input.classList.remove('error', 'success');
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
  }

  for (const error of errors) {
    error.classList.remove('visible');
    error.textContent = '';
  }
}
