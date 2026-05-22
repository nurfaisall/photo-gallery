import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,js,jsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--paper)',
        'paper-2': 'var(--paper-2)',
        ink: 'var(--ink)',
        'ink-2': 'var(--ink-2)',
        'ink-soft': 'var(--ink-soft)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        'line-soft': 'var(--line-soft)',
        card: 'var(--card)',
        accent: 'var(--accent)',
        'accent-soft': 'var(--accent-soft)',
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Instrument Serif', 'Times New Roman', 'serif'],
        sans: ['var(--font-sans)', 'Instrument Sans', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        card: '4px',
        pill: '999px',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(28, 22, 14, 0.04), 0 8px 24px rgba(28, 22, 14, 0.06)',
        hover: '0 2px 6px rgba(28, 22, 14, 0.08), 0 24px 48px rgba(28, 22, 14, 0.12)',
      },
    },
  },
  plugins: [],
};

export default config;
