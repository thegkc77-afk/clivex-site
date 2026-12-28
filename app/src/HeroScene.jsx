import { useEffect, useRef } from 'react'
import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  Group,
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  PointsMaterial,
  CanvasTexture,
  AdditiveBlending,
  LineSegments,
  LineLoop,
  LineBasicMaterial,
  IcosahedronGeometry,
  EdgesGeometry,
  Color,
} from 'three'

const LIME = new Color('#d9ff3d')
const PAPER = new Color('#f2efe8')

function dotSprite() {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.3, 'rgba(255,255,255,0.65)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

// A shell of points around a slowly turning wireframe: content collapsing
// into one shape. Kept deliberately quiet so the headline stays readable.
export default function HeroScene({ reduced = false }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let renderer
    try {
      renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    } catch {
      return // no WebGL: the hero is complete without the visual
    }

    const scene = new Scene()
    const camera = new PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.set(0, 0, 6)

    const group = new Group()
    scene.add(group)

    // --- point shell -------------------------------------------------------
    const COUNT = window.innerWidth < 760 ? 1100 : 2200
    const positions = new Float32Array(COUNT * 3)
    const colors = new Float32Array(COUNT * 3)
    const golden = Math.PI * (3 - Math.sqrt(5))

    for (let i = 0; i < COUNT; i++) {
      const t = i / COUNT
      const y = 1 - t * 2
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = golden * i
      // most points sit on the shell, a few drift inside it
      const spread = i % 7 === 0 ? 0.55 + Math.random() * 0.35 : 1
      const radius = 1.95 * spread
      positions[i * 3] = Math.cos(theta) * r * radius
      positions[i * 3 + 1] = y * radius
      positions[i * 3 + 2] = Math.sin(theta) * r * radius

      const c = i % 5 === 0 ? PAPER : LIME
      const fade = 0.35 + Math.random() * 0.65
      colors[i * 3] = c.r * fade
      colors[i * 3 + 1] = c.g * fade
      colors[i * 3 + 2] = c.b * fade
    }

    const pointsGeo = new BufferGeometry()
    pointsGeo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    pointsGeo.setAttribute('color', new Float32BufferAttribute(colors, 3))

    const sprite = dotSprite()
    const pointsMat = new PointsMaterial({
      size: 0.055,
      map: sprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: AdditiveBlending,
      sizeAttenuation: true,
    })
    const points = new Points(pointsGeo, pointsMat)
    group.add(points)

    // --- wireframe core ----------------------------------------------------
    const icoGeo = new IcosahedronGeometry(1.35, 1)
    const wireGeo = new EdgesGeometry(icoGeo)
    const wireMat = new LineBasicMaterial({ color: 0xd9ff3d, transparent: true, opacity: 0.16 })
    const wire = new LineSegments(wireGeo, wireMat)
    group.add(wire)

    // --- orbit rings -------------------------------------------------------
    function ring(radius, opacity, tiltX, tiltY) {
      const seg = 220
      const pos = new Float32Array(seg * 3)
      for (let i = 0; i < seg; i++) {
        const a = (i / seg) * Math.PI * 2
        pos[i * 3] = Math.cos(a) * radius
        pos[i * 3 + 1] = 0
        pos[i * 3 + 2] = Math.sin(a) * radius
      }
      const geo = new BufferGeometry()
      geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
      const mat = new LineBasicMaterial({ color: 0xd9ff3d, transparent: true, opacity })
      const loop = new LineLoop(geo, mat)
      loop.rotation.x = tiltX
      loop.rotation.y = tiltY
      group.add(loop)
      return { geo, mat, loop }
    }
    const rings = [ring(2.45, 0.2, 1.28, 0.1), ring(2.75, 0.1, 1.9, -0.35)]

    // --- placement ---------------------------------------------------------
    const baseY = () => ((canvas.clientWidth || 1) < 760 ? 0.55 : 0.05)

    const place = () => {
      const w = canvas.clientWidth || 1
      const h = canvas.clientHeight || 1
      const mobile = w < 760
      const aspect = w / h
      group.position.x = mobile ? 0 : Math.min(2.6, aspect * 1.15)
      group.position.y = baseY()
      const s = mobile ? 0.72 : Math.min(1, 0.72 + aspect * 0.12)
      group.scale.setScalar(s)
      pointsMat.opacity = mobile ? 0.5 : 0.85
      wireMat.opacity = mobile ? 0.1 : 0.16
      rings.forEach((r, i) => (r.mat.opacity = (mobile ? 0.5 : 1) * [0.2, 0.1][i]))
    }

    const resize = () => {
      const w = canvas.clientWidth || 1
      const h = canvas.clientHeight || 1
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      place()
      if (reduced) renderer.render(scene, camera)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()

    // --- pointer parallax --------------------------------------------------
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    const onMove = (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1
    }
    if (!reduced) window.addEventListener('pointermove', onMove, { passive: true })

    // --- loop --------------------------------------------------------------
    let raf = 0
    let visible = true
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting }, { threshold: 0 })
    io.observe(canvas)

    const start = performance.now()
    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      if (!visible || document.hidden) return
      const t = (now - start) / 1000

      pointer.x += (pointer.tx - pointer.x) * 0.045
      pointer.y += (pointer.ty - pointer.y) * 0.045

      group.rotation.y = t * 0.12 + pointer.x * 0.35
      group.rotation.x = -0.12 + pointer.y * 0.18 + Math.sin(t * 0.25) * 0.03
      wire.rotation.y = -t * 0.22
      wire.rotation.z = t * 0.08
      rings[0].loop.rotation.z = t * 0.06
      rings[1].loop.rotation.z = -t * 0.04
      group.position.y = baseY() + Math.sin(t * 0.5) * 0.06

      renderer.render(scene, camera)
    }

    if (reduced) {
      renderer.render(scene, camera)
    } else {
      raf = requestAnimationFrame(frame)
    }

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      pointsGeo.dispose()
      pointsMat.dispose()
      sprite.dispose()
      wireGeo.dispose()
      wireMat.dispose()
      icoGeo.dispose()
      rings.forEach((r) => {
        r.geo.dispose()
        r.mat.dispose()
      })
      renderer.dispose()
    }
  }, [reduced])

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />
}
