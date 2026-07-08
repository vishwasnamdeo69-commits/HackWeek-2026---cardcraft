/**
 * constants.js
 * App-wide constants: template definitions, platform configs,
 * validation patterns, and default card data.
 */

export const APP_NAME = 'CardCraft';
export const APP_VERSION = '1.0.0';

/** Default card data — shown on initial load */
export const DEFAULT_CARD = {
  name: 'Alexandra Chen',
  title: 'Senior Product Designer',
  company: 'Acme Studio',
  bio: 'Crafting human-centered digital experiences with a passion for design systems and motion.',
  email: 'alex@acmestudio.io',
  phone: '+1 (415) 555-0192',
  website: 'https://alexchen.design',
  location: 'San Francisco, CA',
  linkedin: 'linkedin.com/in/alexchen',
  github: 'github.com/alexchen',
  twitter: 'x.com/alexchen',
  instagram: '',
  portfolio: 'alexchen.design',
  photo: null,
  template: 'minimal-executive',
};

/** Template definitions */
export const TEMPLATES = [
  {
    id: 'minimal-executive',
    name: 'Minimal Executive',
    description: 'Typography-first. Dark. Linear-inspired.',
    thumbnail: 'minimal',
  },
  {
    id: 'gradient-professional',
    name: 'Gradient Pro',
    description: 'Modern gradients. Stripe-inspired.',
    thumbnail: 'gradient',
  },
  {
    id: 'glass-card',
    name: 'Glass Card',
    description: 'Frosted glass. Apple-inspired.',
    thumbnail: 'glass',
  },
  {
    id: 'corporate-white',
    name: 'Corporate White',
    description: 'Clean. Minimal. Print-ready.',
    thumbnail: 'corporate',
  },
  {
    id: 'creative-portfolio',
    name: 'Creative Portfolio',
    description: 'Bold. Designer-friendly. Framer-inspired.',
    thumbnail: 'creative',
  },
];

/** Social platform configuration */
export const SOCIAL_PLATFORMS = {
  linkedin:  { label: 'LinkedIn',   placeholder: 'linkedin.com/in/yourname',  icon: 'linkedin' },
  github:    { label: 'GitHub',     placeholder: 'github.com/yourname',       icon: 'github' },
  twitter:   { label: 'X / Twitter',placeholder: 'x.com/yourname',            icon: 'twitter' },
  instagram: { label: 'Instagram',  placeholder: 'instagram.com/yourname',    icon: 'instagram' },
  portfolio: { label: 'Portfolio',  placeholder: 'yourportfolio.com',         icon: 'link' },
};

/** Form field configuration */
export const FORM_FIELDS = {
  // Personal
  name:      { label: 'Full Name',  placeholder: 'Alexandra Chen',    required: true,  maxLength: 60  },
  title:     { label: 'Job Title',  placeholder: 'Product Designer',  required: false, maxLength: 80  },
  company:   { label: 'Company',    placeholder: 'Acme Studio',       required: false, maxLength: 60  },
  bio:       { label: 'Short Bio',  placeholder: 'A brief intro...',  required: false, maxLength: 160, multiline: true },
  // Contact
  email:     { label: 'Email',      placeholder: 'you@example.com',   required: false, type: 'email'  },
  phone:     { label: 'Phone',      placeholder: '+1 (555) 000-0000', required: false, type: 'tel'    },
  website:   { label: 'Website',    placeholder: 'https://yoursite.com', required: false, type: 'url' },
  location:  { label: 'Location',   placeholder: 'City, Country',     required: false, maxLength: 60  },
};

/** Validation patterns */
export const VALIDATION = {
  email:   /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  phone:   /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{3,10}([-\s\.]?[0-9]{1,10})?$/,
  url:     /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,})(\/.*)?$/i,
  website: /^(https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)$/,
};

/** Export config */
export const EXPORT = {
  scale: 3,            // html2canvas scale factor (3x = 300 DPI on standard screens)
  cardWidthMM: 88.9,   // standard business card width  (3.5 inches)
  cardHeightMM: 50.8,  // standard business card height (2 inches)
  pdfOrientation: 'landscape',
};

/** Debounce delay for live preview (ms) */
export const PREVIEW_DEBOUNCE_MS = 80;

/** Toast duration (ms) */
export const TOAST_DURATION_MS = 4000;
