/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        pageBg: 'var(--bg-page)',
        sectionBg: 'var(--bg-section)',
        cardSurface: 'var(--bg-card)',
        cardTint: 'var(--bg-card-tint)',
        cardBorder: 'var(--border-card)',
        textMain: 'var(--text-main)',
        textMuted: 'var(--text-muted)',
        charcoal: {
          DEFAULT: '#111215',
          soft: '#1A1C20',
        },
        brand: {
          DEFAULT: '#E8FF47',   // Lemon Primary CTA & Highlight
          bright: '#D9F938',    // Lemon Hover
          light: '#F4FF9E',     // Soft Lemon Tint
          panel: '#111215',     // Charcoal Brand Panel
          tint: 'rgba(232, 255, 71, 0.22)',
          glow: 'rgba(232, 255, 71, 0.38)',
        },
        lavender: {
          DEFAULT: '#B58CFF',         // Electric Lavender
          deep: 'var(--lavender-text)',// High-contrast Lavender text (Light: #7C3AED, Dark: #D3BAFF)
          mid: '#9E72FF',             // Rich Electric Lavender
          soft: 'var(--lavender-soft)',// Adaptive Lavender Surface Fill
          tint: 'rgba(181, 140, 255, 0.16)',
          glow: 'rgba(181, 140, 255, 0.28)',
        },
        status: {
          success: '#16A34A',
          warning: '#D97706',
          danger: '#DC2626',
        },
        darkRoom: {
          bg: 'var(--bg-section)',
          panel: 'var(--bg-card)',
          border: 'var(--border-card)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        btn: '10px',
      },
      boxShadow: {
        'glow-sm': '0 4px 16px rgba(181, 140, 255, 0.16)',
        'glow-md': '0 10px 30px rgba(181, 140, 255, 0.22)',
        'glow-lg': '0 20px 48px rgba(181, 140, 255, 0.26)',
        'glow-btn': '0 6px 20px rgba(232, 255, 71, 0.36)',
        'glow-lemon': '0 8px 24px rgba(232, 255, 71, 0.34)',
        'editorial': '0 12px 36px -8px rgba(17, 18, 21, 0.07), 0 4px 12px -4px rgba(181, 140, 255, 0.10)',
      },
      backgroundImage: {
        'hero-radial': 'radial-gradient(circle at 60% 20%, rgba(181, 140, 255, 0.16) 0%, rgba(232, 255, 71, 0.10) 45%, transparent 78%)',
        'card-gradient': 'linear-gradient(180deg, var(--bg-card) 0%, var(--bg-section) 100%)',
      },
    },
  },
  plugins: [],
};
