/**
 * templates.js
 * Five completely distinct premium business card templates.
 * Each returns an HTML string representing the card's inner content.
 * All templates receive a full state object and render accordingly.
 */

import { sanitizeHTML, stripProtocol, getInitials, truncate } from './utils.js';

/* ─────────────────────────────────────────────────
   SHARED: Social icons SVG
   ───────────────────────────────────────────────── */

const ICONS = {
  email: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.06 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16l.92.92z"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
  location: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  linkedin: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>`,
  github: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>`,
  twitter: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
  instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>`,
  link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
};

/** Returns icon SVG or empty string */
function icon(name, size = 12) {
  const svg = ICONS[name];
  if (!svg) return '';
  return svg.replace('<svg', `<svg width="${size}" height="${size}"`);
}

/** Renders a social links row (shared across templates) */
function renderSocialLinks(state, color = 'rgba(255,255,255,0.6)', size = 12) {
  const platforms = [
    { key: 'linkedin',  icon: 'linkedin'  },
    { key: 'github',    icon: 'github'    },
    { key: 'twitter',   icon: 'twitter'   },
    { key: 'instagram', icon: 'instagram' },
    { key: 'portfolio', icon: 'link'      },
  ];

  const links = platforms
    .filter(p => state[p.key] && state[p.key].trim())
    .map(p => `
      <span class="tpl-social-icon" style="color:${color}; width:${size}px; height:${size}px; display:inline-flex; align-items:center; justify-content:center;">
        ${icon(p.icon, size)}
      </span>
    `).join('');

  if (!links) return '';
  return `<div class="tpl-social-row" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">${links}</div>`;
}

/** Renders a profile avatar */
function renderAvatar(state, size = 64, borderColor = 'rgba(255,255,255,0.2)') {
  if (state.photo) {
    return `<div style="width:${size}px; height:${size}px; border-radius:50%; overflow:hidden; border:2px solid ${borderColor}; flex-shrink:0; box-shadow:0 4px 16px rgba(0,0,0,0.3);">
      <img src="${state.photo}" alt="Profile photo" style="width:100%; height:100%; object-fit:cover;" />
    </div>`;
  }

  const initials = getInitials(state.name);
  return `<div style="width:${size}px; height:${size}px; border-radius:50%; background:linear-gradient(135deg, rgba(139,116,255,0.3), rgba(94,196,212,0.3)); border:2px solid ${borderColor}; display:flex; align-items:center; justify-content:center; flex-shrink:0; font-size:${size * 0.35}px; font-weight:700; color:rgba(255,255,255,0.85); letter-spacing:-0.02em;">
    ${sanitizeHTML(initials)}
  </div>`;
}

/* ═════════════════════════════════════════════════════════════
   TEMPLATE 1: Minimal Executive
   Dark, typography-first, Linear-inspired.
   ═════════════════════════════════════════════════════════════ */

export function renderMinimalExecutive(state) {
  const s = (v) => sanitizeHTML(v || '');
  const hasSocials = ['linkedin','github','twitter','instagram','portfolio'].some(k => state[k]?.trim());

  return `
    <style>
      .tpl-me {
        width: 100%; height: 100%;
        background: #0c0d10;
        font-family: 'Inter', sans-serif;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 28px 32px;
        position: relative;
        overflow: hidden;
        box-sizing: border-box;
      }
      .tpl-me::before {
        content: '';
        position: absolute;
        top: -40px; right: -40px;
        width: 160px; height: 160px;
        background: radial-gradient(circle, rgba(139,116,255,0.12) 0%, transparent 70%);
        border-radius: 50%;
      }
      .tpl-me::after {
        content: '';
        position: absolute;
        bottom: -30px; left: -30px;
        width: 120px; height: 120px;
        background: radial-gradient(circle, rgba(94,196,212,0.08) 0%, transparent 70%);
        border-radius: 50%;
      }
      .tpl-me-top { display: flex; justify-content: space-between; align-items: flex-start; }
      .tpl-me-identity {}
      .tpl-me-name {
        font-size: 22px; font-weight: 800;
        color: #f0f2f7; letter-spacing: -0.03em;
        line-height: 1.1; margin-bottom: 4px;
      }
      .tpl-me-title {
        font-size: 11px; font-weight: 500;
        color: rgba(255,255,255,0.45);
        letter-spacing: 0.10em; text-transform: uppercase;
        margin-bottom: 2px;
      }
      .tpl-me-company {
        font-size: 12px; font-weight: 600;
        color: rgba(139,116,255,0.85);
        letter-spacing: 0.01em;
      }
      .tpl-me-divider {
        width: 32px; height: 2px;
        background: linear-gradient(to right, rgba(139,116,255,0.8), transparent);
        margin: 10px 0;
      }
      .tpl-me-bottom {}
      .tpl-me-contact {
        display: flex; flex-direction: column; gap: 4px;
        margin-bottom: 10px;
      }
      .tpl-me-contact-item {
        display: flex; align-items: center; gap: 6px;
        font-size: 10px; color: rgba(255,255,255,0.45);
      }
      .tpl-me-contact-item svg { opacity: 0.5; }
      .tpl-me-footer {
        display: flex; align-items: center; justify-content: space-between;
      }
      .tpl-me-socials { display: flex; gap: 6px; align-items: center; }
      .tpl-me-wordmark {
        font-size: 8px; font-weight: 700;
        letter-spacing: 0.15em; text-transform: uppercase;
        color: rgba(255,255,255,0.12);
      }
    </style>

    <div class="tpl-me">
      <div class="tpl-me-top">
        <div class="tpl-me-identity">
          <div class="tpl-me-name">${s(state.name) || 'Your Name'}</div>
          ${state.title ? `<div class="tpl-me-title">${s(state.title)}</div>` : ''}
          ${state.company ? `<div class="tpl-me-company">${s(state.company)}</div>` : ''}
        </div>
        ${renderAvatar(state, 52, 'rgba(139,116,255,0.3)')}
      </div>

      <div class="tpl-me-divider"></div>

      <div class="tpl-me-bottom">
        <div class="tpl-me-contact">
          ${state.email    ? `<div class="tpl-me-contact-item">${icon('email',10)}<span>${s(state.email)}</span></div>` : ''}
          ${state.phone    ? `<div class="tpl-me-contact-item">${icon('phone',10)}<span>${s(state.phone)}</span></div>` : ''}
          ${state.website  ? `<div class="tpl-me-contact-item">${icon('globe',10)}<span>${s(stripProtocol(state.website))}</span></div>` : ''}
          ${state.location ? `<div class="tpl-me-contact-item">${icon('location',10)}<span>${s(state.location)}</span></div>` : ''}
        </div>
        <div class="tpl-me-footer">
          <div class="tpl-me-socials">
            ${hasSocials ? renderSocialLinks(state, 'rgba(255,255,255,0.35)', 11) : ''}
          </div>
          <div class="tpl-me-wordmark">CardCraft</div>
        </div>
      </div>
    </div>
  `;
}

/* ═════════════════════════════════════════════════════════════
   TEMPLATE 2: Gradient Professional
   Stripe-inspired. Subtle gradient, modern layout.
   ═════════════════════════════════════════════════════════════ */

export function renderGradientProfessional(state) {
  const s = (v) => sanitizeHTML(v || '');

  return `
    <style>
      .tpl-gp {
        width: 100%; height: 100%;
        background: linear-gradient(135deg, #1a1040 0%, #0f1624 40%, #0d1a2e 100%);
        font-family: 'Inter', sans-serif;
        display: flex;
        align-items: stretch;
        position: relative;
        overflow: hidden;
        box-sizing: border-box;
      }
      .tpl-gp-accent-bar {
        width: 4px;
        background: linear-gradient(to bottom, #8b74ff, #5ec4d4);
        flex-shrink: 0;
      }
      .tpl-gp-body {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding: 24px 28px;
        gap: 16px;
      }
      .tpl-gp-top {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .tpl-gp-text {}
      .tpl-gp-name {
        font-size: 20px; font-weight: 800;
        color: #f0f2f7; letter-spacing: -0.03em; line-height: 1.1;
        margin-bottom: 3px;
      }
      .tpl-gp-role {
        font-size: 11px; font-weight: 500;
        color: rgba(255,255,255,0.45);
        letter-spacing: 0.06em;
      }
      .tpl-gp-company-tag {
        display: inline-flex; align-items: center;
        gap: 4px; margin-top: 4px;
        font-size: 10px; font-weight: 600;
        color: rgba(139,116,255,0.9);
        background: rgba(139,116,255,0.10);
        border: 1px solid rgba(139,116,255,0.20);
        border-radius: 20px; padding: 2px 8px;
      }
      .tpl-gp-bottom {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
      }
      .tpl-gp-contact {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px 16px;
      }
      .tpl-gp-contact-item {
        display: flex; align-items: center; gap: 5px;
        font-size: 9.5px; color: rgba(255,255,255,0.40);
        white-space: nowrap; overflow: hidden;
      }
      .tpl-gp-right {
        display: flex; flex-direction: column;
        align-items: flex-end; gap: 6px;
      }
      .tpl-gp-socials {}
      .tpl-gp-glow {
        position: absolute;
        top: -60px; right: -60px;
        width: 200px; height: 200px;
        background: radial-gradient(circle, rgba(94,196,212,0.10) 0%, transparent 70%);
        border-radius: 50%;
        pointer-events: none;
      }
      .tpl-gp-glow2 {
        position: absolute;
        bottom: -40px; left: 60px;
        width: 140px; height: 140px;
        background: radial-gradient(circle, rgba(139,116,255,0.08) 0%, transparent 70%);
        border-radius: 50%;
        pointer-events: none;
      }
    </style>

    <div class="tpl-gp">
      <div class="tpl-gp-accent-bar"></div>
      <div class="tpl-gp-body">
        <div class="tpl-gp-top">
          ${renderAvatar(state, 56, 'rgba(139,116,255,0.4)')}
          <div class="tpl-gp-text">
            <div class="tpl-gp-name">${s(state.name) || 'Your Name'}</div>
            ${state.title ? `<div class="tpl-gp-role">${s(state.title)}</div>` : ''}
            ${state.company ? `<div><span class="tpl-gp-company-tag">${s(state.company)}</span></div>` : ''}
          </div>
        </div>

        <div class="tpl-gp-bottom">
          <div class="tpl-gp-contact">
            ${state.email    ? `<div class="tpl-gp-contact-item">${icon('email',9)}<span>${s(state.email)}</span></div>` : ''}
            ${state.phone    ? `<div class="tpl-gp-contact-item">${icon('phone',9)}<span>${s(state.phone)}</span></div>` : ''}
            ${state.website  ? `<div class="tpl-gp-contact-item">${icon('globe',9)}<span>${s(stripProtocol(state.website))}</span></div>` : ''}
            ${state.location ? `<div class="tpl-gp-contact-item">${icon('location',9)}<span>${s(state.location)}</span></div>` : ''}
          </div>
          <div class="tpl-gp-right">
            ${renderSocialLinks(state, 'rgba(255,255,255,0.30)', 11)}
          </div>
        </div>
      </div>
      <div class="tpl-gp-glow"></div>
      <div class="tpl-gp-glow2"></div>
    </div>
  `;
}

/* ═════════════════════════════════════════════════════════════
   TEMPLATE 3: Glass Card
   Apple-inspired. Frosted glass, floating layers.
   ═════════════════════════════════════════════════════════════ */

export function renderGlassCard(state) {
  const s = (v) => sanitizeHTML(v || '');

  return `
    <style>
      .tpl-gc {
        width: 100%; height: 100%;
        background: linear-gradient(135deg, #1c2a4a 0%, #0e1a2e 50%, #1a1035 100%);
        font-family: 'Inter', sans-serif;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        overflow: hidden;
        box-sizing: border-box;
      }
      .tpl-gc-orb1 {
        position: absolute; top: -40px; right: -20px;
        width: 180px; height: 180px;
        background: radial-gradient(circle, rgba(139,116,255,0.25) 0%, transparent 70%);
        border-radius: 50%;
      }
      .tpl-gc-orb2 {
        position: absolute; bottom: -30px; left: -20px;
        width: 140px; height: 140px;
        background: radial-gradient(circle, rgba(94,196,212,0.20) 0%, transparent 70%);
        border-radius: 50%;
      }
      .tpl-gc-orb3 {
        position: absolute; top: 40%; right: 15%;
        width: 80px; height: 80px;
        background: radial-gradient(circle, rgba(78,203,141,0.12) 0%, transparent 70%);
        border-radius: 50%;
      }
      .tpl-gc-glass {
        width: calc(100% - 32px);
        height: calc(100% - 28px);
        background: rgba(255,255,255,0.05);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(255,255,255,0.12);
        border-radius: 16px;
        padding: 20px 24px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        position: relative;
        z-index: 1;
        box-shadow: 0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.10);
        box-sizing: border-box;
      }
      .tpl-gc-top {
        display: flex; align-items: center; gap: 14px;
      }
      .tpl-gc-name {
        font-size: 19px; font-weight: 700;
        color: rgba(255,255,255,0.92);
        letter-spacing: -0.025em; line-height: 1.15;
        margin-bottom: 3px;
      }
      .tpl-gc-title {
        font-size: 10.5px; color: rgba(255,255,255,0.45);
        letter-spacing: 0.05em; margin-bottom: 4px;
      }
      .tpl-gc-company {
        font-size: 10.5px; font-weight: 600;
        color: rgba(139,116,255,0.85);
        background: rgba(139,116,255,0.10);
        border: 1px solid rgba(139,116,255,0.20);
        border-radius: 12px;
        padding: 2px 8px;
        display: inline-block;
      }
      .tpl-gc-divider {
        height: 1px;
        background: rgba(255,255,255,0.08);
      }
      .tpl-gc-bottom {
        display: flex; justify-content: space-between; align-items: flex-end;
      }
      .tpl-gc-contact {
        display: flex; flex-direction: column; gap: 4px;
      }
      .tpl-gc-contact-item {
        display: flex; align-items: center; gap: 5px;
        font-size: 9.5px; color: rgba(255,255,255,0.38);
      }
      .tpl-gc-socials { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
      .tpl-gc-bio {
        font-size: 9.5px; color: rgba(255,255,255,0.35);
        line-height: 1.5; max-width: 55%;
      }
    </style>

    <div class="tpl-gc">
      <div class="tpl-gc-orb1"></div>
      <div class="tpl-gc-orb2"></div>
      <div class="tpl-gc-orb3"></div>

      <div class="tpl-gc-glass">
        <div class="tpl-gc-top">
          ${renderAvatar(state, 50, 'rgba(255,255,255,0.15)')}
          <div>
            <div class="tpl-gc-name">${s(state.name) || 'Your Name'}</div>
            ${state.title ? `<div class="tpl-gc-title">${s(state.title)}</div>` : ''}
            ${state.company ? `<div><span class="tpl-gc-company">${s(state.company)}</span></div>` : ''}
          </div>
        </div>

        <div class="tpl-gc-divider"></div>

        <div class="tpl-gc-bottom">
          <div>
            <div class="tpl-gc-contact">
              ${state.email    ? `<div class="tpl-gc-contact-item">${icon('email',9)}<span>${s(state.email)}</span></div>` : ''}
              ${state.phone    ? `<div class="tpl-gc-contact-item">${icon('phone',9)}<span>${s(state.phone)}</span></div>` : ''}
              ${state.location ? `<div class="tpl-gc-contact-item">${icon('location',9)}<span>${s(state.location)}</span></div>` : ''}
              ${state.website  ? `<div class="tpl-gc-contact-item">${icon('globe',9)}<span>${s(stripProtocol(state.website))}</span></div>` : ''}
            </div>
          </div>
          <div class="tpl-gc-socials">
            ${renderSocialLinks(state, 'rgba(255,255,255,0.30)', 11)}
            ${state.bio ? `<div class="tpl-gc-bio">${s(truncate(state.bio, 80))}</div>` : ''}
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ═════════════════════════════════════════════════════════════
   TEMPLATE 4: Corporate White
   Clean, minimal, excellent print readability.
   ═════════════════════════════════════════════════════════════ */

export function renderCorporateWhite(state) {
  const s = (v) => sanitizeHTML(v || '');

  return `
    <style>
      .tpl-cw {
        width: 100%; height: 100%;
        background: #ffffff;
        font-family: 'Inter', sans-serif;
        display: flex;
        flex-direction: column;
        position: relative;
        overflow: hidden;
        box-sizing: border-box;
      }
      .tpl-cw-header {
        background: linear-gradient(135deg, #1a1040, #0f1624);
        padding: 18px 24px;
        display: flex;
        align-items: center;
        gap: 14px;
        flex-shrink: 0;
      }
      .tpl-cw-name {
        font-size: 18px; font-weight: 800;
        color: #ffffff; letter-spacing: -0.025em; line-height: 1.1;
        margin-bottom: 2px;
      }
      .tpl-cw-title {
        font-size: 10px; color: rgba(255,255,255,0.55);
        letter-spacing: 0.08em; text-transform: uppercase;
        margin-bottom: 3px;
      }
      .tpl-cw-company {
        font-size: 11px; font-weight: 600;
        color: rgba(139,116,255,0.90);
      }
      .tpl-cw-body {
        flex: 1;
        padding: 16px 24px;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
      }
      .tpl-cw-left { display: flex; flex-direction: column; gap: 6px; }
      .tpl-cw-right { display: flex; flex-direction: column; gap: 6px; align-items: flex-end; }
      .tpl-cw-contact-item {
        display: flex; align-items: center; gap: 6px;
        font-size: 10px; color: #4a5568;
      }
      .tpl-cw-contact-item svg { color: #8b74ff; flex-shrink: 0; }
      .tpl-cw-footer {
        border-top: 1px solid #f0f2f5;
        padding: 8px 24px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .tpl-cw-socials { display: flex; gap: 6px; }
      .tpl-cw-wordmark {
        font-size: 8px; font-weight: 700;
        letter-spacing: 0.15em; color: #cbd5e0;
        text-transform: uppercase;
      }
      .tpl-cw-bio {
        font-size: 9.5px; color: #718096;
        line-height: 1.5; max-width: 180px;
      }
      .tpl-cw-accent {
        position: absolute;
        bottom: 0; right: 0;
        width: 80px; height: 80px;
        background: linear-gradient(135deg, rgba(139,116,255,0.06), rgba(94,196,212,0.06));
        border-radius: 50% 0 0 0;
      }
    </style>

    <div class="tpl-cw">
      <div class="tpl-cw-header">
        ${renderAvatar(state, 48, 'rgba(255,255,255,0.25)')}
        <div>
          <div class="tpl-cw-name">${s(state.name) || 'Your Name'}</div>
          ${state.title   ? `<div class="tpl-cw-title">${s(state.title)}</div>` : ''}
          ${state.company ? `<div class="tpl-cw-company">${s(state.company)}</div>` : ''}
        </div>
      </div>

      <div class="tpl-cw-body">
        <div class="tpl-cw-left">
          ${state.email    ? `<div class="tpl-cw-contact-item">${icon('email',10)}<span>${s(state.email)}</span></div>` : ''}
          ${state.phone    ? `<div class="tpl-cw-contact-item">${icon('phone',10)}<span>${s(state.phone)}</span></div>` : ''}
          ${state.website  ? `<div class="tpl-cw-contact-item">${icon('globe',10)}<span>${s(stripProtocol(state.website))}</span></div>` : ''}
          ${state.location ? `<div class="tpl-cw-contact-item">${icon('location',10)}<span>${s(state.location)}</span></div>` : ''}
        </div>
        <div class="tpl-cw-right">
          ${state.bio ? `<div class="tpl-cw-bio">${s(truncate(state.bio, 100))}</div>` : ''}
        </div>
      </div>

      <div class="tpl-cw-footer">
        <div class="tpl-cw-socials">
          ${renderSocialLinks(state, '#9aa3b8', 11)}
        </div>
        <div class="tpl-cw-wordmark">CardCraft</div>
      </div>
      <div class="tpl-cw-accent"></div>
    </div>
  `;
}

/* ═════════════════════════════════════════════════════════════
   TEMPLATE 5: Creative Portfolio
   Framer-inspired. Bold, designer-friendly, unique layout.
   ═════════════════════════════════════════════════════════════ */

export function renderCreativePortfolio(state) {
  const s = (v) => sanitizeHTML(v || '');
  const initial = getInitials(state.name);

  return `
    <style>
      .tpl-cp {
        width: 100%; height: 100%;
        background: #0a0a0f;
        font-family: 'Inter', sans-serif;
        display: flex;
        position: relative;
        overflow: hidden;
        box-sizing: border-box;
      }
      .tpl-cp-left {
        width: 42%;
        background: linear-gradient(160deg, rgba(139,116,255,0.18) 0%, rgba(94,196,212,0.10) 100%);
        border-right: 1px solid rgba(255,255,255,0.06);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 20px 16px;
        gap: 10px;
        position: relative;
      }
      .tpl-cp-left::before {
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 3px;
        background: linear-gradient(to right, #8b74ff, #5ec4d4);
      }
      .tpl-cp-monogram {
        width: 68px; height: 68px;
        border-radius: 20px;
        background: linear-gradient(135deg, rgba(139,116,255,0.3), rgba(94,196,212,0.2));
        border: 1.5px solid rgba(139,116,255,0.35);
        display: flex; align-items: center; justify-content: center;
        font-size: 22px; font-weight: 800;
        color: rgba(255,255,255,0.90);
        letter-spacing: -0.02em;
        overflow: hidden;
        flex-shrink: 0;
      }
      .tpl-cp-left-name {
        font-size: 12px; font-weight: 700;
        color: rgba(255,255,255,0.75);
        text-align: center; line-height: 1.3;
        letter-spacing: -0.01em;
      }
      .tpl-cp-left-role {
        font-size: 9px; color: rgba(255,255,255,0.35);
        text-align: center; letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .tpl-cp-right {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 16px 18px;
      }
      .tpl-cp-right-top {}
      .tpl-cp-tagline {
        font-size: 14px; font-weight: 800;
        color: #f0f2f7; letter-spacing: -0.03em;
        line-height: 1.2; margin-bottom: 6px;
      }
      .tpl-cp-bio {
        font-size: 9px; color: rgba(255,255,255,0.35);
        line-height: 1.55; margin-bottom: 10px;
      }
      .tpl-cp-company-chip {
        display: inline-flex; align-items: center;
        gap: 4px; font-size: 9px; font-weight: 600;
        color: rgba(94,196,212,0.85);
        background: rgba(94,196,212,0.08);
        border: 1px solid rgba(94,196,212,0.18);
        border-radius: 20px; padding: 2px 8px;
      }
      .tpl-cp-right-bottom {
        display: flex; flex-direction: column; gap: 5px;
      }
      .tpl-cp-contact-row {
        display: flex; align-items: center; gap: 4px;
        font-size: 9.5px; color: rgba(255,255,255,0.35);
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .tpl-cp-contact-row svg { color: rgba(139,116,255,0.6); flex-shrink: 0; }
      .tpl-cp-socials-row {
        display: flex; gap: 5px; align-items: center;
        margin-top: 4px;
        padding-top: 8px;
        border-top: 1px solid rgba(255,255,255,0.05);
      }
      .tpl-cp-grid-bg {
        position: absolute;
        bottom: -10px; right: -10px;
        width: 80px; height: 80px;
        background-image: radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px);
        background-size: 10px 10px;
      }
    </style>

    <div class="tpl-cp">
      <div class="tpl-cp-left">
        <div class="tpl-cp-monogram">
          ${state.photo
            ? `<img src="${state.photo}" style="width:100%;height:100%;object-fit:cover;" alt="Profile"/>`
            : s(initial)
          }
        </div>
        <div class="tpl-cp-left-name">${s(state.name) || 'Your Name'}</div>
        ${state.title ? `<div class="tpl-cp-left-role">${s(state.title)}</div>` : ''}
      </div>

      <div class="tpl-cp-right">
        <div class="tpl-cp-right-top">
          <div class="tpl-cp-tagline">
            ${state.bio ? s(truncate(state.bio, 48)) : 'Ready to Create Something Great'}
          </div>
          ${state.company ? `<div><span class="tpl-cp-company-chip">@ ${s(state.company)}</span></div>` : ''}
        </div>

        <div class="tpl-cp-right-bottom">
          ${state.email    ? `<div class="tpl-cp-contact-row">${icon('email',9)}<span>${s(state.email)}</span></div>` : ''}
          ${state.phone    ? `<div class="tpl-cp-contact-row">${icon('phone',9)}<span>${s(state.phone)}</span></div>` : ''}
          ${state.website  ? `<div class="tpl-cp-contact-row">${icon('globe',9)}<span>${s(stripProtocol(state.website))}</span></div>` : ''}
          <div class="tpl-cp-socials-row">
            ${renderSocialLinks(state, 'rgba(255,255,255,0.30)', 11)}
          </div>
        </div>
      </div>
      <div class="tpl-cp-grid-bg"></div>
    </div>
  `;
}

/* ─────────────────────────────────────────────────
   Template Registry — maps template IDs to renderers
   ───────────────────────────────────────────────── */

export const TEMPLATE_RENDERERS = {
  'minimal-executive':    renderMinimalExecutive,
  'gradient-professional': renderGradientProfessional,
  'glass-card':           renderGlassCard,
  'corporate-white':      renderCorporateWhite,
  'creative-portfolio':   renderCreativePortfolio,
};

/**
 * Renders a template by ID into an HTML string.
 * Falls back to 'minimal-executive' for unknown IDs.
 * @param {string} templateId
 * @param {Object} state
 * @returns {string}
 */
export function renderTemplate(templateId, state) {
  const renderer = TEMPLATE_RENDERERS[templateId] || renderMinimalExecutive;
  return renderer(state);
}

/**
 * Renders a tiny thumbnail version of a template (for the template gallery).
 * Uses scale transform to fit the card into a small preview.
 * @param {string} templateId
 * @returns {string}
 */
export function renderThumbnail(templateId) {
  // Use a minimal state for thumbnails
  const thumbState = {
    name: 'Your Name',
    title: 'Job Title',
    company: 'Company',
    bio: '',
    email: 'you@email.com',
    phone: '',
    website: '',
    location: 'City, Country',
    linkedin: 'linkedin',
    github: 'github',
    twitter: '',
    instagram: '',
    portfolio: '',
    photo: null,
    template: templateId,
  };

  return renderTemplate(templateId, thumbState);
}
