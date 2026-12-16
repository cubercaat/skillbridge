import type { Config } from 'tailwindcss';
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        page: '#F1F2F5', work: '#F7F8FA', card: '#FFFFFF', ink: '#17191F', mute: '#777D87',
        line: '#E5E7EB', brand: { DEFAULT: '#087F67', 2: '#12A383', 50: '#E8F5F1' }, dark: '#171A20',
      },
      fontFamily: { sans: ['var(--font-sans)', 'system-ui', 'sans-serif'] },
      borderRadius: { card: '22px' },
      boxShadow: { card: '0 1px 2px rgba(23,25,31,.04), 0 8px 24px -12px rgba(23,25,31,.10)', lift: '0 2px 4px rgba(23,25,31,.05), 0 16px 32px -14px rgba(23,25,31,.18)' },
    },
  },
  plugins: [],
} satisfies Config;
