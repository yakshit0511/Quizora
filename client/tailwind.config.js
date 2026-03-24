/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                primary: '#7c3aed',
                'primary-light': '#a855f7',
                'primary-dark': '#5b21b6',
                accent: '#8b5cf6',
                dark: '#0a0a0f',
                'dark-card': '#13131a',
                'dark-border': '#2d2d3d',
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            animation: {
                float: 'float 6s ease-in-out infinite',
                'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
                'slide-up': 'slide-up 0.5s ease-out forwards',
                'fade-in': 'fade-in 0.6s ease-out forwards',
                'rotate-3d': 'rotate3d 8s linear infinite',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                'pulse-glow': {
                    '0%, 100%': { opacity: '1', filter: 'drop-shadow(0 0 10px rgba(124,58,237,0.4))' },
                    '50%': { opacity: '0.7', filter: 'drop-shadow(0 0 20px rgba(124,58,237,0.8))' },
                },
                'slide-up': {
                    '0%': { transform: 'translateY(30px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                'fade-in': {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                rotate3d: {
                    '0%': { transform: 'perspective(1000px) rotateY(0deg)' },
                    '100%': { transform: 'perspective(1000px) rotateY(360deg)' },
                }
            }
        },
    },
    plugins: [],
}
