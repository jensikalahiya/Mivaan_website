import React, { Suspense, useEffect, useMemo, useRef, useState, Component } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; import Lenis from 'lenis';
import { Menu, X, Plus, Minus, Check, MoveUpRight, Instagram, Mail, ArrowRight, Play, MapPin, Zap, Monitor, BarChart3, Layers, Sun, Moon, MessageCircle, Phone } from 'lucide-react';
import './opening.css';
import './studio.css';
import { HeroScrollFilm } from './components/site/HeroScrollFilm';
import { PushDeskSection } from './components/site/PushDeskSection';
import { LowerSite, Pricing, ContactSection, QuoteForm, SiteFooter } from './components/site/LowerSite';
gsap.registerPlugin(ScrollTrigger);
const projects = [{ name: 'AFTER HOURS', category: 'HOSPITALITY / BRAND EXPERIENCE', color: '#ec6e32', sub: 'Good nights. Great stories.', style: 'night' }, { name: 'FORM & FIELD', category: 'LIFESTYLE / E-COMMERCE', color: '#9caa78', sub: 'Objects for a slower life.', style: 'form' }, { name: 'OFFSCRIPT', category: 'FASHION / DIGITAL CAMPAIGN', color: '#c5a3e4', sub: 'Wear your own story.', style: 'fashion' }, { name: 'THE DAILY', category: 'FOOD & BEVERAGE / IDENTITY', color: '#e7bf4f', sub: 'A little good, every day.', style: 'daily' }, { name: 'NORTHSTAR', category: 'REAL ESTATE / WEB DESIGN', color: '#7b9cb2', sub: 'Room for what’s next.', style: 'north' }];
const heroScreens = [
    { title: 'HORIZON', eyebrow: 'BRAND EXPERIENCE', headline: ['EXPLORE', 'BEYOND.'], bg: '#142230', fg: '#ffffff', accent: '#3b82f6', kind: 'landscape' },
    { title: 'OFFSCRIPT', eyebrow: 'E-COMMERCE', headline: ['OWN YOUR', 'STORY.'], bg: '#f7f6f3', fg: '#1a1a18', accent: '#E30613', kind: 'commerce' },
    { title: 'MIVAAN', eyebrow: 'FEATURED', headline: ['Brand.', 'Build.', 'Grow.'], bg: '#8f0812', fg: '#ffffff', accent: '#E30613', kind: 'featured' },
    { title: 'THE DAILY', eyebrow: 'HOSPITALITY', headline: ['GOOD NIGHTS.', 'GREAT TASTE.'], bg: '#1c1817', fg: '#fff8f0', accent: '#E30613', kind: 'food' },
    { title: 'NORTHSTAR', eyebrow: 'REAL ESTATE', headline: ['ROOM FOR', 'WHAT’S NEXT.'], bg: '#f3eee6', fg: '#1a1a18', accent: '#c48a47', kind: 'arch' }
];
function makeHeroScreenTexture(s) { const c = document.createElement('canvas'); c.width = 768; c.height = 512; const x = c.getContext('2d'); x.fillStyle = s.bg; x.fillRect(0, 0, 768, 512); if (s.kind === 'featured') { const g = x.createLinearGradient(0, 0, 768, 512); g.addColorStop(0, '#b3000d'); g.addColorStop(.55, '#75050d'); g.addColorStop(1, '#240407'); x.fillStyle = g; x.fillRect(0, 0, 768, 512); x.strokeStyle = 'rgba(255,140,140,0.22)'; x.lineWidth = 3; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(0, 320 + i * 28); x.bezierCurveTo(240, 210 + i * 18, 480, 410 - i * 15, 768, 170 + i * 22); x.stroke() } x.fillStyle = '#ffffff'; x.font = '700 66px "DM Sans", Arial'; s.headline.forEach((t, i) => x.fillText(t, 58, 155 + i * 76)); x.fillStyle = 'rgba(255,255,255,0.75)'; x.font = '600 16px Arial'; x.fillText('MIVAAN DIGITAL SOLUTIONS', 58, 448) } else { x.fillStyle = s.bg === '#f7f6f3' || s.bg === '#f3eee6' ? 'rgba(26,26,24,0.08)' : 'rgba(255,255,255,0.08)'; x.fillRect(0, 0, 768, 58); x.fillStyle = s.fg; x.font = 'bold 20px Arial'; x.fillText(s.title, 34, 37); x.fillStyle = s.accent; x.fillRect(640, 18, 92, 24); x.fillStyle = '#fff'; x.font = 'bold 11px Arial'; x.fillText('EXPLORE', 658, 34); x.fillStyle = s.accent; x.font = 'bold 14px Arial'; x.fillText(s.eyebrow, 36, 110); x.fillStyle = s.fg; x.font = '800 50px "Barlow Condensed", Arial'; s.headline.forEach((t, i) => x.fillText(t, 36, 175 + i * 54)); if (s.kind === 'commerce') { x.fillStyle = '#e5e1da'; x.fillRect(450, 120, 250, 320); x.fillStyle = '#1a1a18'; x.font = 'bold 20px Arial'; x.fillText('TEE', 555, 285) } else if (s.kind === 'food') { x.fillStyle = '#3b241d'; x.beginPath(); x.arc(570, 285, 125, 0, Math.PI * 2); x.fill(); x.fillStyle = '#eb8c34'; x.beginPath(); x.arc(570, 285, 92, 0, Math.PI * 2); x.fill() } else if (s.kind === 'landscape') { const g = x.createLinearGradient(0, 220, 768, 512); g.addColorStop(0, '#27496d'); g.addColorStop(1, '#0c1622'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 512); x.lineTo(260, 260); x.lineTo(490, 380); x.lineTo(680, 220); x.lineTo(768, 320); x.lineTo(768, 512); x.closePath(); x.fill() } else { for (let i = 0; i < 3; i++) { x.fillStyle = ['#d4c2a3', '#9b8667', '#78644c'][i]; x.fillRect(435 + i * 92, 165 + i * 32, 74, 300) } } } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
function makeSoftShadowTexture() { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 18, 128, 128, 128); g.addColorStop(0, 'rgba(26,26,24,0.28)'); g.addColorStop(.55, 'rgba(26,26,24,0.10)'); g.addColorStop(1, 'rgba(251,249,247,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }
function makeHaloTexture() { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d'); const g = x.createRadialGradient(256, 256, 145, 256, 256, 252); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.32, 'rgba(255,235,232,0.45)'); g.addColorStop(.5, 'rgba(255,255,255,0.95)'); g.addColorStop(.68, 'rgba(255,224,218,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }
function makePedestalGlowTexture() { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d'); const g = x.createRadialGradient(256, 256, 90, 256, 256, 250); g.addColorStop(0, 'rgba(255,210,165,0.55)'); g.addColorStop(.55, 'rgba(255,190,155,0.28)'); g.addColorStop(.78, 'rgba(26,26,24,0.14)'); g.addColorStop(1, 'rgba(251,249,247,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }
function makeLaptopLogoTexture() { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.clearRect(0, 0, 128, 128); x.fillStyle = '#E30613'; x.beginPath(); x.moveTo(64, 46); x.lineTo(94, 24); x.lineTo(106, 66); x.lineTo(78, 96); x.lineTo(64, 74); x.closePath(); x.fill(); x.fillStyle = '#E30613'; x.beginPath(); x.moveTo(64, 46); x.lineTo(34, 24); x.lineTo(22, 66); x.lineTo(50, 96); x.lineTo(64, 74); x.closePath(); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }
function GalleryCard({ s, index }) { const ref = useRef(); const [hovered, setHovered] = useState(false); const [texture] = useState(() => makeHeroScreenTexture(s)); useEffect(() => () => texture.dispose(), [texture]); useEffect(() => { document.body.style.cursor = hovered ? 'pointer' : 'auto'; return () => { document.body.style.cursor = 'auto' } }, [hovered]); const offset = index - 2; const a = offset * .44; const radius = 3.35; const baseX = Math.sin(a) * radius; const baseZ = .2 - Math.cos(a) * radius + 1.45; const baseY = 1.92 + (2 - Math.abs(offset)) * .15; const isFeatured = index === 2; useFrame(({ clock }, dt) => { if (!ref.current) return; const floatY = Math.sin(clock.getElapsedTime() * 1.5 + index * .85) * .035; const targetZ = hovered ? baseZ + .28 : baseZ; const targetY = (hovered ? baseY + .09 : baseY) + floatY; const targetScale = hovered ? 1.07 : 1; ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, targetZ, Math.min(1, dt * 8)); ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, targetY, Math.min(1, dt * 8)); ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, targetScale, Math.min(1, dt * 8))) }); return <group ref={ref} position={[baseX, baseY, baseZ]} rotation={[.05, -a * .88, 0]} onPointerOver={e => { e.stopPropagation(); setHovered(true) }} onPointerOut={() => setHovered(false)}><RoundedBox args={[isFeatured ? 1.88 : 1.58, isFeatured ? 1.22 : 1.06, .055]} radius={.04}><meshStandardMaterial color={isFeatured || hovered ? '#E30613' : '#1f1d1c'} roughness={.38} metalness={.2} /></RoundedBox><mesh position={[0, 0, .03]}><planeGeometry args={[isFeatured ? 1.76 : 1.48, isFeatured ? 1.1 : .96]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh></group> }
function PottedPlant({ position = [1.75, .16, .48] }) { return <group position={position}><mesh position={[0, .19, 0]}><cylinderGeometry args={[.23, .17, .38, 24]} /><meshStandardMaterial color="#f5f2ed" roughness={.4} /></mesh><mesh position={[0, .37, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[.21, 20]} /><meshStandardMaterial color="#3c2b22" roughness={.9} /></mesh>{[[0, .56, 0, .15, 0, .1], [.11, .54, .06, -.35, .5, -.4], [-.11, .52, .05, .3, .4, .45], [.06, .58, -.09, -.4, -.3, -.25], [-.07, .55, -.08, .35, -.4, .3], [.15, .46, 0, -.55, .2, -.6], [-.14, .46, -.02, .5, -.2, .55]].map(([x, y, z, rx, ry, rz], i) => <mesh key={i} position={[x, y, z]} rotation={[rx, ry, rz]} scale={[.42, 1.45, .18]}><sphereGeometry args={[.13, 12, 10]} /><meshStandardMaterial color={i % 2 ? '#5ca13f' : '#77bd55'} roughness={.55} /></mesh>)}</group> }
function Character({ reduced }) { const body = useRef(), head = useRef(); const [logoTex] = useState(() => makeLaptopLogoTexture()); useEffect(() => () => logoTex.dispose(), [logoTex]); useFrame(({ pointer, clock }) => { if (!body.current || reduced) return; const t = clock.getElapsedTime(); body.current.rotation.y = THREE.MathUtils.lerp(body.current.rotation.y, -.14 + pointer.x * .24, .05); body.current.position.y = .12 + Math.sin(t * 1.8) * .025; if (head.current) { head.current.rotation.z = Math.sin(t * 1.2) * .035; head.current.rotation.x = Math.sin(t * 2.1) * .03 } }); return <group ref={body} position={[0, .12, .48]} rotation={[0, -.14, 0]} scale={1.12}><mesh position={[0, .34, -.1]} scale={[1.22, .6, 1.08]}><sphereGeometry args={[.88, 32, 24]} /><meshStandardMaterial color="#E30613" roughness={.72} /></mesh><mesh position={[0, .64, -.55]} scale={[.98, .78, .56]}><sphereGeometry args={[.65, 24, 20]} /><meshStandardMaterial color="#E30613" roughness={.76} /></mesh><Float speed={reduced ? 0 : 1.4} rotationIntensity={reduced ? 0 : .04} floatIntensity={reduced ? 0 : .06}><group position={[0, .52, .02]}><RoundedBox args={[.58, .64, .44]} radius={.2} position={[0, .28, 0]}><meshStandardMaterial color="#ffffff" roughness={.24} /></RoundedBox><mesh position={[0, .62, .02]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.25, .095, 16, 32]} /><meshStandardMaterial color="#E30613" roughness={.58} /></mesh><RoundedBox args={[.17, .38, .08]} radius={.035} position={[.14, .42, .23]} rotation={[.12, 0, -.15]}><meshStandardMaterial color="#E30613" roughness={.58} /></RoundedBox><RoundedBox args={[.14, .28, .07]} radius={.03} position={[.03, .44, .22]} rotation={[.1, 0, .18]}><meshStandardMaterial color="#E30613" roughness={.58} /></RoundedBox><group ref={head} position={[0, .99, .02]}><mesh><sphereGeometry args={[.39, 40, 40]} /><meshStandardMaterial color="#ffffff" roughness={.14} metalness={.1} /></mesh><RoundedBox args={[.58, .23, .19]} radius={.09} position={[0, .01, .3]}><meshStandardMaterial color="#1a1a18" metalness={.65} roughness={.12} /></RoundedBox>{[-.115, .115].map((ex, i) => <mesh key={i} position={[ex, .03, .4]} rotation={[0, 0, .22]}><torusGeometry args={[.048, .012, 10, 18, Math.PI * .85]} /><meshBasicMaterial color="#ffffff" /></mesh>)}</group>{[-1, 1].map(s => <group key={s}><RoundedBox args={[.18, .44, .2]} radius={.08} position={[s * .36, .32, .22]} rotation={[.65, 0, s * .22]}><meshStandardMaterial color="#ffffff" roughness={.26} /></RoundedBox><RoundedBox args={[.2, .24, .44]} radius={.09} position={[s * .22, -.04, .34]} rotation={[.18, s * -.15, 0]}><meshStandardMaterial color="#ffffff" roughness={.26} /></RoundedBox></group>)}<RoundedBox args={[.96, .04, .62]} radius={.02} position={[0, .16, .52]} rotation={[.1, 0, 0]}><meshStandardMaterial color="#b4bac0" metalness={.65} roughness={.26} /></RoundedBox><RoundedBox args={[.96, .6, .04]} radius={.02} position={[0, .44, .78]} rotation={[-.22, 0, 0]}><meshStandardMaterial color="#d2d6db" metalness={.6} roughness={.22} /></RoundedBox><mesh position={[0, .44, .803]} rotation={[-.22, 0, 0]}><planeGeometry args={[.22, .22]} /><meshBasicMaterial map={logoTex} transparent toneMapped={false} /></mesh></group></Float></group> }
function Scene({ reduced, heroScroll }) { const group = useRef(), look = useMemo(() => new THREE.Vector3(), []); const [shadowTex] = useState(() => makeSoftShadowTexture()); const [haloTex] = useState(() => makeHaloTexture()); const [pedGlowTex] = useState(() => makePedestalGlowTexture()); useEffect(() => () => { shadowTex.dispose(); haloTex.dispose(); pedGlowTex.dispose() }, [shadowTex, haloTex, pedGlowTex]); const { camera, size } = useThree(); useEffect(() => { camera.fov = size.width < 900 ? 42 : 35; camera.lookAt(0, 1.05, -.25); camera.updateProjectionMatrix() }, [size.width, camera]); useFrame(({ pointer }) => { const p = heroScroll?.current || 0; const zoomP = Math.max(0, (p - .38) / .62); const baseFov = size.width < 900 ? 42 : 35; const z = THREE.MathUtils.lerp(12.4, 1.35, zoomP); const y = THREE.MathUtils.lerp(2.45, .66, zoomP); const ly = THREE.MathUtils.lerp(1.22, .52, zoomP); const lz = THREE.MathUtils.lerp(-.25, .82, zoomP); camera.position.set(0, y, z); look.set(0, ly, lz); camera.lookAt(look); camera.fov = THREE.MathUtils.lerp(baseFov, 28, zoomP); camera.updateProjectionMatrix(); if (!group.current) return; const damp = 1 - zoomP * .85; group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, reduced ? 0 : pointer.x * .07 * damp, .035); group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, reduced ? 0 : pointer.y * -.025 * damp, .035) }); return <><ambientLight intensity={1.95} color="#fffaf6" /><directionalLight position={[4, 8, 6]} intensity={2.35} color="#ffffff" /><directionalLight position={[-5, 4, 3]} intensity={1.35} color="#ffdcd9" /><directionalLight position={[0, 3, -5]} intensity={1.15} color="#ffe6e2" /><group ref={group} scale={.88}><mesh position={[0, 1.62, -1.65]}><planeGeometry args={[5.6, 5.6]} /><meshBasicMaterial map={haloTex} transparent depthWrite={false} /></mesh>{heroScreens.map((s, i) => <GalleryCard key={s.title} index={i} s={s} />)}<Character reduced={reduced} /><PottedPlant /><mesh position={[0, .02, .25]}><cylinderGeometry args={[2.45, 2.52, .18, 64]} /><meshStandardMaterial color="#ffffff" roughness={.22} metalness={.06} /></mesh><mesh position={[0, -.072, .25]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[2.49, .035, 12, 64]} /><meshStandardMaterial color="#ffd5b8" emissive="#ffb085" emissiveIntensity={1.1} /></mesh><mesh position={[0, -.095, .25]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[3.6, 48]} /><meshBasicMaterial map={pedGlowTex} transparent depthWrite={false} /></mesh><mesh position={[0, -.09, .25]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[3.2, 48]} /><meshBasicMaterial map={shadowTex} transparent opacity={.4} depthWrite={false} /></mesh></group></> }
function GlobalScrollScene({ scrollRef, reduced }) { const camGroup = useRef(), particles = useRef(); const rings = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ z: -i * 3.8, x: Math.sin(i * 1.7) * 3.4, y: Math.cos(i * 1.3) * 1.8, r: 1.6 + (i % 3) * .65, rot: [i * .4, i * .7, 0], red: i % 2 === 0 })), []); const dots = useMemo(() => { const arr = []; for (let i = 0; i < 90; i++) { arr.push([(Math.sin(i * 12.9898) * 43758.5453 % 1 - .5) * 18, (Math.cos(i * 78.233) * 19341.123 % 1 - .5) * 10, -(i / 90) * 52]) } return arr }, []); useFrame(({ camera, pointer, clock }) => { const p = scrollRef.current; const targetZ = THREE.MathUtils.lerp(6, -44, p); camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, .08); camera.position.x = THREE.MathUtils.lerp(camera.position.x, reduced ? 0 : pointer.x * 1.1, .04); camera.position.y = THREE.MathUtils.lerp(camera.position.y, reduced ? 0 : pointer.y * .6, .04); camera.lookAt(0, 0, camera.position.z - 8); if (camGroup.current && !reduced) { camGroup.current.rotation.z = Math.sin(clock.getElapsedTime() * .2) * .05 } }); return <><ambientLight intensity={1.5} color="#fffaf6" /><directionalLight position={[5, 8, 6]} intensity={2} color="#ffffff" /><directionalLight position={[-5, -4, 3]} intensity={1.2} color="#ff8b8d" /><group ref={camGroup}>{rings.map((o, i) => <group key={i} position={[o.x, o.y, o.z]} rotation={o.rot}><mesh><torusGeometry args={[o.r, .022, 12, 48]} /><meshStandardMaterial color={o.red ? '#E30613' : '#1a1a18'} transparent opacity={.18} metalness={.4} roughness={.3} /></mesh><mesh position={[o.r, 0, 0]}><octahedronGeometry args={[.16, 0]} /><meshStandardMaterial color={o.red ? '#E30613' : '#1a1a18'} transparent opacity={.35} metalness={.5} roughness={.25} /></mesh></group>)}<group ref={particles}>{dots.map((pos, i) => <mesh key={i} position={pos}><sphereGeometry args={[i % 3 === 0 ? .055 : .03, 8, 8]} /><meshBasicMaterial color={i % 4 === 0 ? '#E30613' : '#1a1a18'} transparent opacity={.22} /></mesh>)}</group></group></> }
function GlobalScrollStage({ scrollRef, active, reduced }) { return <div className={'global-3d-stage' + (active ? ' active' : '')} aria-hidden="true"><Canvas camera={{ position: [0, 0, 6], fov: 48, near: .1, far: 65 }} dpr={[1, 1.35]} gl={{ antialias: true, alpha: true }} frameloop={reduced ? 'demand' : active ? 'always' : 'never'}><Suspense fallback={null}><GlobalScrollScene scrollRef={scrollRef} reduced={reduced} /></Suspense></Canvas></div> }
function Tilt3D({ children, className = '', strength = 8, reduced = false }) { const ref = useRef(); const onMove = e => { if (reduced || !ref.current) return; const r = ref.current.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5; const y = (e.clientY - r.top) / r.height - .5; ref.current.style.transform = `perspective(1100px) rotateY(${(x * strength).toFixed(2)}deg) rotateX(${(-y * strength).toFixed(2)}deg) translateZ(8px)` }; const onLeave = () => { if (ref.current) ref.current.style.transform = 'perspective(1100px) rotateY(0deg) rotateX(0deg) translateZ(0px)' }; return <div ref={ref} className={'tilt-3d ' + className} onMouseMove={onMove} onMouseLeave={onLeave}>{children}</div> }
function About3DScene({ reduced }) { const g = useRef(); const [hovered, setHovered] = useState(-1); useFrame(({ pointer, clock }) => { if (!g.current) return; const t = clock.getElapsedTime(); g.current.rotation.y = (reduced ? 0 : t * .28) + pointer.x * .35; g.current.rotation.x = pointer.y * -.2 }); const nodes = [[1.65, 0, 0], [-1.65, 0, 0], [0, 1.65, 0], [0, -1.65, 0]]; return <><ambientLight intensity={1.7} color="#fffaf6" /><directionalLight position={[4, 6, 5]} intensity={2.5} color="#ffffff" /><directionalLight position={[-4, -3, 3]} intensity={1.5} color="#ff8b8d" /><Float speed={reduced ? 0 : 1.5} floatIntensity={.35} rotationIntensity={.15}><group ref={g}><mesh position={[-.55, 0, 0]} rotation={[0, 0, .22]}><boxGeometry args={[.52, 1.9, .42]} /><meshStandardMaterial color="#E30613" metalness={.35} roughness={.22} /></mesh><mesh position={[0, .15, .08]} rotation={[0, 0, -.58]}><boxGeometry args={[.46, 1.35, .42]} /><meshStandardMaterial color="#E30613" metalness={.35} roughness={.22} /></mesh><mesh position={[.55, 0, 0]} rotation={[0, 0, -.22]}><boxGeometry args={[.52, 1.9, .42]} /><meshStandardMaterial color="#E30613" metalness={.35} roughness={.22} /></mesh><mesh rotation={[Math.PI / 2.3, .2, 0]}><torusGeometry args={[1.65, .04, 16, 64]} /><meshStandardMaterial color="#1a1a18" metalness={.65} roughness={.2} /></mesh><mesh rotation={[-Math.PI / 3, .4, .3]}><torusGeometry args={[2.05, .028, 16, 64]} /><meshStandardMaterial color="#E30613" metalness={.5} roughness={.25} /></mesh>{nodes.map((pos, i) => <mesh key={i} position={pos} scale={hovered === i ? 1.45 : 1} onPointerOver={e => { e.stopPropagation(); setHovered(i) }} onPointerOut={() => setHovered(-1)}><octahedronGeometry args={[.18, 0]} /><meshStandardMaterial color={hovered === i ? '#E30613' : '#1a1a18'} metalness={.5} roughness={.2} /></mesh>)}</group></Float><OrbitControls enableZoom={false} enablePan={false} autoRotate={!reduced} autoRotateSpeed={1.2} /></> }
function About3D({ reduced }) { const ref = useRef(); const [vis, setVis] = useState(false); useEffect(() => { const o = new IntersectionObserver(([e]) => setVis(e.isIntersecting)); if (ref.current) o.observe(ref.current); return () => o.disconnect() }, []); return <div ref={ref} className="about-3d" title="Drag to rotate 3D MIVAAN emblem"><SceneBoundary><Canvas camera={{ position: [0, 0, 5.4], fov: 38 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }} frameloop={reduced ? 'demand' : vis ? 'always' : 'never'}><Suspense fallback={null}><About3DScene reduced={reduced} /></Suspense></Canvas></SceneBoundary></div> }
function Services3DScene({ activeService, reduced }) { const g = useRef(); useFrame(({ pointer, clock }) => { if (!g.current) return; const t = clock.getElapsedTime(); g.current.rotation.y = THREE.MathUtils.lerp(g.current.rotation.y, (reduced ? 0 : Math.sin(t * .5) * .22) + pointer.x * .25, .05); g.current.rotation.x = THREE.MathUtils.lerp(g.current.rotation.x, pointer.y * -.12, .05) }); return <><ambientLight intensity={1.8} color="#fffaf6" /><directionalLight position={[5, 7, 6]} intensity={2.4} color="#ffffff" /><directionalLight position={[-4, 2, 3]} intensity={1.4} color="#ffd6d4" /><Float speed={reduced ? 0 : 1.6} floatIntensity={.22} rotationIntensity={.08}><group ref={g}>{activeService === 0 && <group><RoundedBox args={[3.1, 2.05, .14]} radius={.08}><meshStandardMaterial color="#1a1a18" metalness={.5} roughness={.25} /></RoundedBox><mesh position={[0, .05, .08]}><planeGeometry args={[2.86, 1.68]} /><meshStandardMaterial color="#fbf9f7" roughness={.4} /></mesh><RoundedBox args={[2.5, .38, .04]} radius={.03} position={[0, .62, .1]}><meshStandardMaterial color="#E30613" roughness={.3} /></RoundedBox><RoundedBox args={[1.15, .95, .05]} radius={.04} position={[-.68, -.18, .11]}><meshStandardMaterial color="#1a1a18" roughness={.35} /></RoundedBox><RoundedBox args={[1.15, .95, .05]} radius={.04} position={[.68, -.18, .11]}><meshStandardMaterial color="#E30613" roughness={.35} /></RoundedBox><RoundedBox args={[.95, 1.65, .12]} radius={.1} position={[1.35, -.32, .38]} rotation={[0, -.28, 0]}><meshStandardMaterial color="#1a1a18" metalness={.55} roughness={.2} /></RoundedBox><RoundedBox args={[.8, 1.4, .04]} radius={.04} position={[1.35, -.32, .45]} rotation={[0, -.28, 0]}><meshStandardMaterial color="#E30613" roughness={.3} /></RoundedBox></group>}{activeService === 1 && <group><RoundedBox args={[1.85, 2.75, .16]} radius={.16}><meshStandardMaterial color="#1a1a18" metalness={.55} roughness={.2} /></RoundedBox><RoundedBox args={[1.62, 2.45, .04]} radius={.1} position={[0, 0, .09]}><meshStandardMaterial color="#651721" roughness={.35} /></RoundedBox><RoundedBox args={[1.2, .45, .06]} radius={.04} position={[0, .45, .14]}><meshStandardMaterial color="#E30613" roughness={.3} /></RoundedBox><mesh position={[.75, .95, .35]}><sphereGeometry args={[.26, 24, 24]} /><meshStandardMaterial color="#E30613" roughness={.25} /></mesh><mesh position={[-.85, -.75, .35]}><torusGeometry args={[.22, .07, 14, 28]} /><meshStandardMaterial color="#ff8b8d" roughness={.3} /></mesh></group>}{activeService === 2 && <group position={[0, -.5, 0]}><RoundedBox args={[3.4, .14, 1.6]} radius={.05} position={[0, -.15, 0]}><meshStandardMaterial color="#1a1a18" metalness={.4} roughness={.3} /></RoundedBox>{[.55, .95, 1.35, 1.85, 2.35].map((h, i) => <RoundedBox key={i} args={[.42, h, .42]} radius={.06} position={[-1.15 + i * .58, h / 2 - .08, 0]}><meshStandardMaterial color={i === 4 ? '#E30613' : i >= 2 ? '#E30613' : '#2b2625'} metalness={.35} roughness={.25} /></RoundedBox>)}</group>}{activeService === 3 && <group><mesh rotation={[0, -.25, 0]}><cylinderGeometry args={[1.25, 1.25, .28, 48]} /><meshStandardMaterial color="#E30613" metalness={.3} roughness={.22} /></mesh><mesh position={[0, .16, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.45, .04, 16, 64]} /><meshStandardMaterial color="#1a1a18" metalness={.6} roughness={.2} /></mesh>{[-.95, -.32, .32, .95].map((x, i) => <mesh key={i} position={[x, -1.25, .35]}><sphereGeometry args={[.22, 20, 20]} /><meshStandardMaterial color={['#E30613', '#E30613', '#fbf9f7', '#1a1a18'][i]} roughness={.3} /></mesh>)}</group>}</group></Float><OrbitControls enableZoom={false} enablePan={false} autoRotate={!reduced} autoRotateSpeed={1.0} /></> }
function Services3D({ activeService, reduced }) { const ref = useRef(); const [vis, setVis] = useState(false); useEffect(() => { const o = new IntersectionObserver(([e]) => setVis(e.isIntersecting)); if (ref.current) o.observe(ref.current); return () => o.disconnect() }, []); return <div ref={ref} className="services-3d" title="Drag to rotate 3D service model"><span className="drag-3d-hint">DRAG TO ROTATE 3D</span><SceneBoundary><Canvas camera={{ position: [0, .25, 5.5], fov: 38 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }} frameloop={reduced ? 'demand' : vis ? 'always' : 'never'}><Suspense fallback={null}><Services3DScene activeService={activeService} reduced={reduced} /></Suspense></Canvas></SceneBoundary></div> }
function Contact3DScene({ reduced }) { const g = useRef(); useFrame(({ pointer, clock }) => { if (!g.current) return; const t = clock.getElapsedTime(); g.current.rotation.y = (reduced ? 0 : t * .12) + pointer.x * .15; g.current.rotation.x = pointer.y * -.08 }); return <><ambientLight intensity={1.4} color="#fff5f5" /><directionalLight position={[5, 6, 4]} intensity={2.2} color="#ffffff" /><group ref={g}><Float speed={1.2} floatIntensity={.4}><mesh position={[-4.2, 1.2, -2]}><torusGeometry args={[1.1, .18, 20, 48]} /><meshStandardMaterial color="#1a1a18" metalness={.5} roughness={.25} /></mesh></Float><Float speed={1.5} floatIntensity={.5}><mesh position={[4.4, -1.0, -1.5]}><icosahedronGeometry args={[1.05, 0]} /><meshStandardMaterial color="#ffffff" metalness={.2} roughness={.3} transparent opacity={.22} /></mesh></Float><Float speed={1.1} floatIntensity={.35}><mesh position={[3.6, 1.6, -3]}><sphereGeometry args={[.65, 32, 32]} /><meshStandardMaterial color="#1a1a18" metalness={.6} roughness={.2} /></mesh></Float><Float speed={1.3} floatIntensity={.4}><mesh position={[-3.6, -1.4, -2.5]}><octahedronGeometry args={[.75, 0]} /><meshStandardMaterial color="#E30613" metalness={.4} roughness={.25} /></mesh></Float></group></> }
function Contact3D({ reduced }) { const ref = useRef(); const [vis, setVis] = useState(false); useEffect(() => { const o = new IntersectionObserver(([e]) => setVis(e.isIntersecting)); if (ref.current) o.observe(ref.current); return () => o.disconnect() }, []); return <div ref={ref} className="contact-3d" aria-hidden="true"><Canvas camera={{ position: [0, 0, 7], fov: 42 }} dpr={[1, 1.4]} gl={{ antialias: true, alpha: true }} frameloop={reduced ? 'demand' : vis ? 'always' : 'never'}><Suspense fallback={null}><Contact3DScene reduced={reduced} /></Suspense></Canvas></div> }
class SceneBoundary extends Component { state = { failed: false }; static getDerivedStateFromError() { return { failed: true } } render() { return this.state.failed ? <div className="scene-fallback">{projects.slice(0, 3).map(p => <Poster p={p} key={p.name} />)}</div> : this.props.children } }
function Poster({ p }) { return <div className={'poster ' + p.style} style={{ '--poster': p.color }}><span className="poster-top">MIVAAN STUDIO®<span>BRAND CONCEPT</span></span><h3>{p.name}</h3><div className="poster-object"><i /><i /><i /></div><p>{p.sub}</p><span className="poster-bottom">INDEPENDENT THINKING. DISTINCTIVE DESIGN.</span></div> }
function App() {
    const pricingPage = window.location.pathname.replace(/\/+$/, '') === '/pricing';
    const home = pricingPage ? '/' : '';
    const [menu, setMenu] = useState(false);
    const [quote, setQuote] = useState(null);
    const [heroVisible, setHeroVisible] = useState(!pricingPage);
    const [theme, setTheme] = useState(() => {
      try {
        return localStorage.getItem('mivaan-theme') === 'dark' ? 'dark' : 'light';
      } catch {
        return 'light';
      }
    });
    useEffect(() => {
      document.documentElement.classList.toggle('dark', theme === 'dark');
      document.documentElement.dataset.theme = theme;
      try { localStorage.setItem('mivaan-theme', theme); } catch {}
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b0c10' : '#E30613');
    }, [theme]);
    const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'));
    useEffect(() => {
      const hero = document.querySelector('#home');
      if (!hero) return;
      const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting), { threshold: .1 });
      observer.observe(hero);
      return () => observer.disconnect();
    }, []);
    useEffect(() => {
      document.body.classList.toggle('in-hero', heroVisible);
      return () => document.body.classList.remove('in-hero');
    }, [heroVisible]);
    useEffect(() => {
      document.title = pricingPage ? 'Pricing | MIVAAN Digital Solutions' : 'MIVAAN — Digital Marketing Agency in Surat';
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let lenis = null;
      let raf = 0;
      if (!reduced) {
        lenis = new Lenis({ duration: 1.15, anchors: true });
        const tick = t => { lenis.raf(t); raf = requestAnimationFrame(tick); };
        raf = requestAnimationFrame(tick);
        lenis.on('scroll', ScrollTrigger.update);
      }
      let hashTimer = 0;
      const hash = window.location.hash;
      if (!pricingPage && hash && hash !== '#home') {
        const scrollToHash = () => {
          let targetTop = null;
          if (hash === '#services') {
            const hero = document.getElementById('home');
            const maxScroll = hero ? Math.max(0, hero.offsetHeight - window.innerHeight) : 0;
            if (maxScroll > 0) targetTop = hero.offsetTop + maxScroll * 0.09;
          } else {
            const el = document.querySelector(hash);
            if (el) targetTop = el.getBoundingClientRect().top + window.scrollY - 95;
          }
          if (targetTop !== null) {
            if (lenis) lenis.scrollTo(targetTop, { immediate: false });
            else window.scrollTo({ top: targetTop, behavior: reduced ? 'auto' : 'smooth' });
          }
        };
        hashTimer = window.setTimeout(scrollToHash, 450);
      }
      return () => {
        if (hashTimer) clearTimeout(hashTimer);
        if (raf) cancelAnimationFrame(raf);
        lenis?.destroy();
      };
    }, [pricingPage]);
    useEffect(() => {
      if (quote === null) return;
      const previous = document.activeElement;
      const old = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const dialog = document.querySelector('.ls-quote-dialog');
      dialog?.querySelector('input')?.focus();
      const key = e => {
        if (e.key === 'Escape') setQuote(null);
        if (e.key === 'Tab') {
          const nodes = [...dialog.querySelectorAll('button,input,textarea,select,a[href]')];
          if (e.shiftKey && document.activeElement === nodes[0]) { e.preventDefault(); nodes.at(-1)?.focus(); }
          else if (!e.shiftKey && document.activeElement === nodes.at(-1)) { e.preventDefault(); nodes[0]?.focus(); }
        }
      };
      document.addEventListener('keydown', key);
      return () => { document.body.style.overflow = old; document.removeEventListener('keydown', key); previous?.focus?.(); };
    }, [quote]);
    const open = (service) => { setQuote(typeof service === 'string' ? service : ''); setMenu(false); };
    return <>
      <a className="skip" href="#main">Skip to content</a>
      <header>
        <a className="wordmark" href={home+'#home'}><img src={theme === 'dark' ? '/images/mivaan-logo-dark.svg' : '/images/mivaan-logo.svg'} alt="MIVAAN Digital Solutions" width="185" height="45" /></a>
        <nav className={menu ? 'open' : ''}>
          <a href={home+'#about'} onClick={()=>setMenu(false)}>About Us</a>
          <a
            href={home+'#services'}
            onClick={(e)=>{
              setMenu(false);
              if (!pricingPage) {
                const hero = document.getElementById('home');
                const maxScroll = hero ? Math.max(0, hero.offsetHeight - window.innerHeight) : 0;
                if (maxScroll > 0) {
                  e.preventDefault();
                  window.scrollTo({ top: hero.offsetTop + maxScroll * 0.09, behavior: 'smooth' });
                }
              }
            }}
          >What We Do</a>
          <a href={home+'#work'} onClick={()=>setMenu(false)}>Our Work</a>
          <a href="/pricing" onClick={()=>setMenu(false)}>Pricing</a>
          <a href={home+'#process'} onClick={()=>setMenu(false)}>The Process</a>
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button className="button small header-cta pill-btn" onClick={()=>open()}>Let's Talk Growth <ArrowRight size={15}/></button>
          <button className="menu-button" aria-label={menu?'Close menu':'Open menu'} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
        </div>
      </header>
      <main id="main">
        {pricingPage ? <div className="lower-site"><Pricing onContact={open} standalone/><ContactSection/></div> : <>
          <div className="opening"><HeroScrollFilm onContact={open}/><PushDeskSection/></div>
          <LowerSite onContact={open}/>
        </>}
      </main>
      <SiteFooter pricingPage={pricingPage} theme={theme}/>
      <div className="floating-actions">
        <a
          className="floating-fab floating-call"
          href="tel:+919712962862"
          aria-label="Call MIVAAN Digital Solutions"
          title="Call +91 97129 62862"
        >
          <Phone size={20} aria-hidden="true"/>
        </a>
        <button
          type="button"
          className="floating-fab floating-contact"
          onClick={()=>open()}
          aria-label="Let's talk"
          title="Let's talk"
        >
          <MessageCircle size={20} aria-hidden="true"/>
        </button>
      </div>
      {quote !== null && <div className="modal" onClick={e=>{if(e.target===e.currentTarget)setQuote(null);}}>
        <section className="dialog ls-quote-dialog" role="dialog" aria-modal="true" aria-labelledby="quote-title">
          <button className="close" aria-label="Close project brief" onClick={()=>setQuote(null)}><X/></button>
          <h2 id="quote-title">Let's talk growth.</h2>
          <QuoteForm initial={quote}/>
        </section>
      </div>}
    </>;
}
createRoot(document.getElementById('root')).render(<App />);
