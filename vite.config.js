import tailwindcss from '@tailwindcss/vite';
import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';export default defineConfig({resolve:{alias:{'@':fileURLToPath(new URL('./src',import.meta.url))}},plugins:[react(),tailwindcss()],build:{rollupOptions:{output:{manualChunks(id){if(id.includes('node_modules/three/'))return 'three';if(id.includes('@react-three')||id.includes('three-stdlib')||id.includes('@use-gesture')||id.includes('maath'))return 'three-react';if(id.includes('gsap')||id.includes('lenis'))return 'motion';}}}}});
