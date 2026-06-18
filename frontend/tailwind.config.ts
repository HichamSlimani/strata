import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Pale sediment-paper ground, ochre-clay rule lines, teal verified layers.
        sediment: 'rgb(var(--sediment-rgb) / <alpha-value>)',
        paper: 'rgb(var(--paper-rgb) / <alpha-value>)',
        vellum: 'rgb(var(--vellum-rgb) / <alpha-value>)',
        ink: 'rgb(var(--ink-rgb) / <alpha-value>)',
        muted: 'rgb(var(--muted-rgb) / <alpha-value>)',
        faint: 'rgb(var(--faint-rgb) / <alpha-value>)',
        clay: 'rgb(var(--clay-rgb) / <alpha-value>)',
        teal: 'rgb(var(--teal-rgb) / <alpha-value>)',
        rust: 'rgb(var(--rust-rgb) / <alpha-value>)',
        rule: 'var(--rule)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        xs: '2px',
        sm: '4px',
      },
      keyframes: {
        'band-settle': {
          '0%': { transform: 'translateY(-18px)', opacity: '0' },
          '60%': { transform: 'translateY(2px)', opacity: '1' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'drift': {
          '0%': { transform: 'translate(0, 0)' },
          '50%': { transform: 'translate(0, -1.2%)' },
          '100%': { transform: 'translate(0, 0)' },
        },
        'pulse-soft': {
          '0%,100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        'core-scan': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(900%)' },
        },
      },
      animation: {
        'band-settle': 'band-settle 0.7s cubic-bezier(0.16,1,0.3,1) both',
        'drift': 'drift 26s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 1.8s ease-in-out infinite',
        'core-scan': 'core-scan 3.4s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
