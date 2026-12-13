export default {
  darkMode: 'class',
  content: ['./index.html','./src/**/*.{js,jsx}'],
  theme: { extend: {
    fontFamily: { sans: ['"Plus Jakarta Sans"','Inter','system-ui','sans-serif'] },
    boxShadow: { xs: '0 1px 2px 0 rgb(15 23 42 / 0.04)' },
    keyframes: {
      fadeIn: { from:{opacity:0}, to:{opacity:1} },
      zoomIn: { from:{opacity:0, transform:'scale(.96) translateY(6px)'}, to:{opacity:1, transform:'none'} },
      slideIn: { from:{transform:'translateX(100%)'}, to:{transform:'none'} },
      slideLeft: { from:{transform:'translateX(-100%)'}, to:{transform:'none'} },
      up: { from:{opacity:0, transform:'translateY(8px)'}, to:{opacity:1, transform:'none'} },
    },
    animation: { fadeIn:'fadeIn .18s ease-out', zoomIn:'zoomIn .2s cubic-bezier(.2,.8,.2,1)', slideIn:'slideIn .28s cubic-bezier(.2,.8,.2,1)', slideLeft:'slideLeft .25s cubic-bezier(.2,.8,.2,1)', up:'up .25s ease-out' },
  } },
  plugins: [],
}
