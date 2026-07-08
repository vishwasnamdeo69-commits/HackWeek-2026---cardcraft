# CardCraft — Digital Business Card Generator

> A premium, browser-based digital business card generator with 5 professionally designed templates, real-time live preview, and high-quality PNG/PDF export.

![CardCraft Preview](assets/screenshots/preview.png)

[![HackWeek 2026](https://img.shields.io/badge/HackWeek-2026-8b74ff?style=flat-square)](https://github.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-5ec4d4?style=flat-square)](LICENSE)
[![Pure Vanilla JS](https://img.shields.io/badge/Vanilla-JS%20%2B%20HTML%20%2B%20CSS-4ecb8d?style=flat-square)]()

---

## ✨ Overview

**CardCraft** is a production-quality, HackWeek-winning digital business card generator designed to feel like a premium personal branding tool. No backend. No authentication. No database. No frameworks. Just beautiful, handcrafted HTML, CSS, and Vanilla JavaScript.

Think of it as the **"Canva of Digital Business Cards"** — designed to impress recruiters, engineers, designers, and HackWeek judges alike.

---

## 🚀 Features

### Core
- 📋 **Personal Info** — Name, title, company, bio
- 📞 **Contact Details** — Email, phone, website, location
- 🌐 **Social Links** — LinkedIn, GitHub, X/Twitter, Instagram, Portfolio
- 📸 **Photo Upload** — Drag-and-drop or click-to-upload with auto square crop
- 👁️ **Live Preview** — Real-time card updates as you type (debounced at 80ms)
- 🎨 **5 Premium Templates** — Each with a completely unique design personality

### Templates
| # | Name | Inspiration | Style |
|---|------|-------------|-------|
| 1 | Minimal Executive | Linear | Dark, typography-first |
| 2 | Gradient Professional | Stripe | Subtle gradients, modern |
| 3 | Glass Card | Apple | Frosted glass, floating layers |
| 4 | Corporate White | Print | Clean, minimal, excellent readability |
| 5 | Creative Portfolio | Framer | Bold, designer-friendly, unique split layout |

### Export
- 📥 **PNG Export** — 3× scale (300 DPI equivalent) via html2canvas
- 📄 **PDF Export** — Standard business card dimensions (3.5" × 2") via jsPDF
- 🔒 **100% Private** — All processing in browser, zero data collected

### UX Polish
- ✨ Animated ambient gradient background
- 🎭 Smooth template-switch transitions
- ⌨️ Full keyboard navigation & tab panel support
- ♿ ARIA labels, roles, live regions for screen readers
- 📱 Fully responsive — desktop, tablet, mobile
- 🎯 Inline validation — email, phone, URL
- 🔔 Toast notification system
- 🌀 Ripple effects on buttons
- 🐌 `prefers-reduced-motion` support

---

## 📁 Project Structure

```
CardCraft/
├── index.html              # Main application page
├── css/
│   ├── variables.css       # Design token system (colors, spacing, typography)
│   ├── base.css            # CSS reset, global styles, fonts
│   ├── layout.css          # Page grid, app shell, ambient background
│   ├── components.css      # All UI components (navbar, buttons, forms, toasts)
│   ├── animations.css      # Keyframes & micro-interaction utilities
│   └── responsive.css      # Breakpoints: 1200, 1024, 768, 480px
├── js/
│   ├── app.js              # Entry point — orchestrates all modules
│   ├── state.js            # Reactive pub/sub state store
│   ├── preview.js          # Live preview subscription & debounce
│   ├── templates.js        # 5 template renderers (HTML string generators)
│   ├── uploader.js         # Image upload, drag-drop, FileReader, canvas crop
│   ├── exporter.js         # PNG + PDF export via html2canvas / jsPDF
│   ├── renderer.js         # DOM update engine with transition
│   ├── validation.js       # Field validation with inline error display
│   ├── utils.js            # Pure utility functions (debounce, sanitize, etc.)
│   └── constants.js        # App constants, defaults, template list
├── vendor/
│   ├── html2canvas.min.js  # v1.4.1 — canvas capture
│   └── jspdf.umd.min.js    # v2.5.1 — PDF generation
├── assets/
│   └── icons/              # SVG icons (inline in templates.js)
├── README.md
└── LICENSE
```

---

## 🛠️ Technologies

| Technology | Purpose |
|-----------|---------|
| HTML5 | Structure, semantic markup, ARIA |
| CSS3 | Design system, animations, responsive layout |
| Vanilla JS (ES Modules) | Application logic, state, events |
| html2canvas 1.4.1 | DOM-to-canvas capture for PNG export |
| jsPDF 2.5.1 | PDF generation at correct business card dimensions |
| Google Fonts (Inter) | Premium typography |

**Zero** build tools. **Zero** frameworks. **Zero** dependencies beyond the two export libraries.

---

## 🏃 Setup & Running

```bash
# Simply open index.html in your browser
# No server, no build step, no npm install required

# OR use a simple local server for best ES Module support:
python -m http.server 8080
# Then visit http://localhost:8080
```

> **Note**: Chrome and Edge open ES module files directly from the filesystem (`file://`). Firefox may require a local server.

---

## 🏗️ Architecture

### State Management
`state.js` implements a minimal reactive pub/sub store:
```js
setState({ name: 'Alex' });           // Update state
subscribe('*', (state) => { ... });   // Listen for all changes
subscribe('name', (val) => { ... });  // Listen for specific field
```

### Live Preview Pipeline
```
User types → input event → setState() → emit('*') → preview.js debounce (80ms) → renderer.js → innerHTML injection → card updates
```

### Template Rendering
Each template is a pure function: `(state) → HTML string`. Styles are scoped inline per template to prevent leakage. Templates render into the preview element AND into an off-screen element for export.

### Export Pipeline
```
Click Export → Create off-screen card element → Wait for images → html2canvas capture → PNG blob / jsPDF PDF → Download trigger → Cleanup
```

---

## 🎨 Design System

The entire UI is driven by CSS custom properties defined in `variables.css`:

- **Colors**: Slate, Graphite, Charcoal, Soft Indigo, Purple, Muted Cyan, Emerald
- **Typography**: Inter font with a 10-step size scale
- **Spacing**: 4px-base grid (--space-1 through --space-32)
- **Shadows**: 5 elevation levels + glow + card shadow
- **Animations**: 7 named keyframe sets + transition tokens
- **Border Radius**: 6px through 9999px (full)

---

## ♿ Accessibility

- Semantic HTML5 elements throughout
- All interactive elements have ARIA labels
- Tab panels use `role="tablist"`, `role="tab"`, `role="tabpanel"` with proper `aria-selected`
- Form fields linked to labels via `for`/`id`
- Inline errors use `role="alert"` and `aria-live="polite"`
- Toast container uses `aria-live="assertive"`
- Full keyboard navigation: Tab, Enter, Space, Arrow keys
- Visible focus rings on all interactive elements
- `prefers-reduced-motion` disables all animations instantly
- High contrast text throughout (WCAG AA compliant)

---

## ⚡ Performance

- **Debounced preview**: 80ms debounce prevents thrashing during fast typing
- **requestAnimationFrame**: Template transitions use rAF for smooth rendering
- **Efficient DOM**: innerHTML injection with minimal reflows
- **Image preloading**: Off-screen export element waits for all images before capture
- **Lazy scroll observer**: Intersection Observer for section entrance animations
- **Memory safe**: Event listeners cleaned up via `{ once: true }` where applicable

---

## 📱 Responsive Strategy

| Breakpoint | Layout Change |
|-----------|--------------|
| > 1200px | Full desktop — sidebar + preview side by side |
| ≤ 1200px | Sidebar narrows to 340px |
| ≤ 1024px | Stacked layout — preview above editor |
| ≤ 768px | Mobile layout — single column, condensed tabs |
| ≤ 480px | Small mobile — compressed grid, hidden labels |

---

## 🧪 Testing Every Feature

| Feature | How to Test |
|---------|-------------|
| Live Preview | Type in any field — card updates in ~80ms |
| Template Switch | Click template cards in gallery — card animates |
| Image Upload | Drag photo to upload zone OR click to browse |
| Image Removal | Click × button in upload preview |
| PNG Export | Click "Download PNG" — file downloads |
| PDF Export | Click "Download PDF" — file downloads |
| Validation | Enter invalid email/phone, click outside field |
| Reset | Click "Reset Card" — all fields & image clear |
| Keyboard Nav | Tab through form, Arrow keys on tab buttons |
| Reduced Motion | Enable in OS settings — animations disabled |
| Responsive | Open DevTools → responsive mode → resize |
| Toast | Export succeeds/fails — notification appears |

---

## ⚠️ Known Limitations

1. **Cross-origin images**: html2canvas cannot capture externally hosted images (CORS). Profile photos are always base64 data URLs so this is not an issue for this app.
2. **Font rendering in export**: If Google Fonts fail to load (offline), export falls back to system sans-serif.
3. **PDF vector text**: jsPDF rasterizes the card as an image, not as vector text — this is intentional for pixel-perfect fidelity.
4. **Firefox local file**: ES Modules via `file://` may require a local server in Firefox.
5. **Very long names**: Names over ~24 characters may overflow on some templates — templates truncate gracefully.

---

## 🔮 Future Enhancements

- QR code generation pointing to a digital profile URL
- Additional templates (Neon Dark, Minimal Light, Watercolor)
- Color accent customization per template
- Font selection (Geist, Bricolage, Syne)
- Card flipside (back of card design)
- Share via link (localStorage + URL encoding)
- Batch export for multiple templates
- Card size presets (EU, square, iPhone wallet)
- vCard (.vcf) download for instant contact saving
- Dark/light mode toggle for the app UI
- Undo/Redo history

---

## 📜 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 🙌 Credits

- **Design Inspiration**: Linear, Stripe, Apple, Framer, Vercel, Raycast
- **Typography**: [Inter](https://rsms.me/inter/) by Rasmus Andersson
- **Canvas Capture**: [html2canvas](https://html2canvas.hertzen.com/) by Niklas von Hertzen
- **PDF Generation**: [jsPDF](https://github.com/parallax/jsPDF) by Parallax

---

*Built with ❤️ for HackWeek '26*
