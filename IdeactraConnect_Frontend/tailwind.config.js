export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        cyan: '#06B6D4',
        skyblue: '#0EA5E9',
        lavender: '#A78BFA',
        paleMint: '#CCFBF1',
        glass: '#ffffff',
        navy: '#0B1736'
      },
      boxShadow: {
        soft: '0 2px 8px rgba(0,0,0,0.04)',
        glow: '0 2px 8px rgba(0,0,0,0.04)'
      },
      backgroundImage: {
        'soft-radial': 'none'
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}
