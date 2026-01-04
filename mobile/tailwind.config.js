/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // iOS system colors
        systemBlue: '#007AFF',
        systemGreen: '#34C759',
        systemIndigo: '#5856D6',
        systemOrange: '#FF9500',
        systemPink: '#FF2D55',
        systemPurple: '#AF52DE',
        systemRed: '#FF3B30',
        systemTeal: '#5AC8FA',
        systemYellow: '#FFCC00',
        systemGray: '#8E8E93',
        systemGray2: '#AEAEB2',
        systemGray3: '#C7C7CC',
        systemGray4: '#D1D1D6',
        systemGray5: '#E5E5EA',
        systemGray6: '#F2F2F7',

        // Semantic colors
        label: '#000000',
        secondaryLabel: '#3C3C43',
        tertiaryLabel: '#3C3C4399',

        // Background colors
        systemBackground: '#FFFFFF',
        secondarySystemBackground: '#F2F2F7',
      },
    },
  },
  plugins: [],
}

