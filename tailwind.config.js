/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        lightGray: "#F5F5F5",
        orange: "#E62E00",
        darkGray: "#1A1A1A",
        blackPure: "#000000",
        gray55: "#555555",
        dark12: "#121212",
        grayD9: "#D9D9D9",

        // warna lama (opsional, tetap dipertahankan)
        base_purple: '#5C0081',
        base_semi_purple: '#8300B7',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
};
