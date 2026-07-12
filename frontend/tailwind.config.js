export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#111827', // Very dark slate (like wireframe)
        card: '#1F2937', // Darker gray for cards
        primary: '#3B82F6', // Blue for buttons and active states
        secondary: '#10B981', // Green for success states
        danger: '#EF4444', // Red for alerts
        textBase: '#F3F4F6', // Light gray for text
        textMuted: '#9CA3AF', // Muted text
      }
    },
  },
  plugins: [],
}
