export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        page: 'var(--page)', bg: 'var(--bg)', surface: 'var(--surface)', ink: 'var(--ink)',
        bg: 'var(--bg)', surface: 'var(--surface)', ink: 'var(--ink)',
        muted: 'var(--muted)', line: 'var(--line)', accent: 'var(--accent)',
      },
      fontFamily: { sans: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
