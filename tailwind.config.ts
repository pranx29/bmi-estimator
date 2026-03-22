import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  safelist: [
    // Dynamic alignment pill colours — generated at runtime, must not be purged
    'bg-sage', 'bg-charcoal',
    // Dynamic button states
    'bg-stone-mid', 'text-stone-deep',
    // Confidence badge variants
    'text-clay', 'bg-clay-light', 'border-clay/20',
    'text-sage-dark', 'bg-sage-light', 'border-sage/20',
  ],
  theme: {
    extend: {
      colors: {
        linen:    { DEFAULT: '#F7F4F0', dark: '#EDE8E1' },
        stone:    { DEFAULT: '#E8E2D9', mid: '#C9BFB0', deep: '#9E9285' },
        charcoal: { DEFAULT: '#1C1C1C', soft: '#3A3530', muted: '#6B6460' },
        sage:     { DEFAULT: '#6B8F71', light: '#EBF1EC', dark: '#4A6650' },
        clay:     { DEFAULT: '#B85C38', light: '#F5EAE4' },
        bmi: {
          under:  '#7B9CC4',
          normal: '#6B8F71',
          over:   '#C9904A',
          obese:  '#B85C38',
        },
      },
      fontFamily: {
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        sans:    ['"Inter"', 'system-ui', 'sans-serif'],
        mono:    ['"DM Mono"', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1rem' }],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      maxWidth: {
        // Max camera panel width on wide viewports
        camera: '380px',
      },
      aspectRatio: {
        camera: '3/4',
      },
      transitionDuration: {
        400: '400ms',
      },
    },
  },
  plugins: [],
};

export default config;
