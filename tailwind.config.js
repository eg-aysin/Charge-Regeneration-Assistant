/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ns: {
          nav: '#607799',
          'nav-sub': '#526882',
          section: '#607799',
          blue: '#1a6faf',
          'blue-hover': '#1562a0',
          border: '#c5ccda',
          'table-header': '#d3d9e3',
          bg: '#e9ecef',
          link: '#1a6faf',
          text: '#333333',
        },
      },
    },
  },
  plugins: [],
}
