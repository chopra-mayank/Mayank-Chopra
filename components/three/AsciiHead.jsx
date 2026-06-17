'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { AsciiEffect } from 'three/examples/jsm/effects/AsciiEffect.js'

// A real-time 3D form rendered as live ASCII characters — the "Dev OS" centerpiece.
export default function AsciiHead() {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let W = mount.clientWidth  || 360
    let H = mount.clientHeight || 360
    const isMobile = window.matchMedia('(max-width: 767px)').matches

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(W, H)

    const scene  = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, W / H, 1, 1000)
    camera.position.z = 8

    // Organic, head-like icosphere (noise-displaced)
    const geo = new THREE.IcosahedronGeometry(2.7, 14)
    const pos = geo.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      const n = Math.sin(v.x * 2.0) * Math.cos(v.y * 2.0) * 0.16 + Math.sin(v.z * 3.0) * 0.05
      v.multiplyScalar(1 + n)
      pos.setXYZ(i, v.x, v.y, v.z)
    }
    geo.computeVertexNormals()

    const mat  = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 0.62, metalness: 0.0 })
    const mesh = new THREE.Mesh(geo, mat)
    scene.add(mesh)

    scene.add(new THREE.AmbientLight(0x335544, 1.1))
    const d1 = new THREE.DirectionalLight(0xffffff, 3.0); d1.position.set(4, 5, 6);   scene.add(d1)
    const d2 = new THREE.DirectionalLight(0x33ffaa, 1.4); d2.position.set(-5, -3, -4); scene.add(d2)

    const effect = new AsciiEffect(renderer, ' .:-=+*#%@', { invert: true, resolution: 0.2 })
    effect.setSize(W, H)
    const el = effect.domElement
    el.style.color = '#00ff9c'
    el.style.backgroundColor = 'transparent'
    el.style.fontFamily = 'var(--font-geist-mono), ui-monospace, monospace'
    mount.appendChild(el)

    const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 }
    function onMove(e) {
      const r = mount.getBoundingClientRect()
      target.y = ((e.clientX - r.left) / r.width  - 0.5) * 0.9
      target.x = ((e.clientY - r.top)  / r.height - 0.5) * 0.5
    }
    if (!isMobile) window.addEventListener('pointermove', onMove)

    const clock = new THREE.Clock()
    let rafId
    function tick() {
      rafId = requestAnimationFrame(tick)
      const t = clock.getElapsedTime()
      cur.x += (target.x - cur.x) * 0.05
      cur.y += (target.y - cur.y) * 0.05
      mesh.rotation.y = t * 0.35 + cur.y
      mesh.rotation.x = Math.sin(t * 0.3) * 0.15 + cur.x
      effect.render(scene, camera)
    }
    tick()

    function onResize() {
      W = mount.clientWidth || 360
      H = mount.clientHeight || 360
      camera.aspect = W / H
      camera.updateProjectionMatrix()
      renderer.setSize(W, H)
      effect.setSize(W, H)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      if (!isMobile) window.removeEventListener('pointermove', onMove)
      geo.dispose()
      mat.dispose()
      renderer.dispose()
      if (el.parentNode) el.parentNode.removeChild(el)
    }
  }, [])

  return <div ref={mountRef} style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }} />
}
