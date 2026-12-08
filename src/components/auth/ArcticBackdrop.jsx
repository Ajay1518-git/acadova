import { useEffect, useRef } from 'react'
import { ARCTIC_ICE } from './authTheme'

function createParticles(count, width, height) {
  return Array.from({ length: count }, (_, index) => ({
    x: ((index * 97) % 100) * 0.01 * width,
    y: ((index * 53) % 100) * 0.01 * height,
    radius: 1.2 + (index % 4) * 0.65,
    speedX: ((index % 2 === 0 ? 1 : -1) * (0.12 + (index % 5) * 0.04)),
    speedY: -(0.14 + (index % 6) * 0.045),
    phase: index * 0.7,
    alpha: 0.22 + (index % 5) * 0.1,
  }))
}

export default function ArcticBackdrop({ dark = true, variant = 'landing' }) {
  const canvasRef = useRef(null)
  const variantRef = useRef(variant)

  useEffect(() => {
    variantRef.current = variant
  }, [variant])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reducedMotion = motionQuery.matches
    let frameId = 0
    let width = 0
    let height = 0
    let particles = []

    const setupSize = () => {
      const isLanding = variantRef.current === 'landing'
      width = window.innerWidth
      height = window.innerHeight
      const isMobile = width < 768
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = isLanding ? (isMobile ? 22 : 38) : isMobile ? 14 : 24
      particles = createParticles(count, width, height)
    }

    const drawAtmosphere = () => {
      const isLanding = variantRef.current === 'landing'
      const grad = ctx.createLinearGradient(0, 0, width, height)
      if (dark) {
        grad.addColorStop(0, '#051524')
        grad.addColorStop(0.5, ARCTIC_ICE.deep)
        grad.addColorStop(1, '#0F4564')
      } else {
        grad.addColorStop(0, ARCTIC_ICE.mist)
        grad.addColorStop(0.6, '#D9F3FD')
        grad.addColorStop(1, '#BCE8FA')
      }
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)

      // Subtle atmospheric depth glow
      const glowX = isLanding ? width * 0.7 : width * 0.5
      const glowY = isLanding ? height * 0.48 : height * 0.35
      const glowRadius = Math.max(width, height) * (isLanding ? 0.6 : 0.48)
      const radial = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, glowRadius)
      if (dark) {
        radial.addColorStop(0, isLanding ? 'rgba(77, 182, 214, 0.3)' : 'rgba(30, 126, 160, 0.18)')
        radial.addColorStop(0.45, 'rgba(30, 126, 160, 0.12)')
        radial.addColorStop(1, 'rgba(5, 21, 36, 0)')
      } else {
        radial.addColorStop(0, isLanding ? 'rgba(77, 182, 214, 0.28)' : 'rgba(169, 228, 247, 0.32)')
        radial.addColorStop(0.55, 'rgba(169, 228, 247, 0.14)')
        radial.addColorStop(1, 'rgba(230, 248, 255, 0)')
      }
      ctx.fillStyle = radial
      ctx.fillRect(0, 0, width, height)
    }

    const drawLightTrails = timeSec => {
      const isLanding = variantRef.current === 'landing'
      const trailCount = isLanding ? 4 : 2
      const speedFactor = isLanding ? 0.32 : 0.22

      for (let i = 0; i < trailCount; i += 1) {
        const yBase = height * (isLanding ? 0.22 + i * 0.19 : 0.32 + i * 0.28)
        const amplitude = (isLanding ? 56 : 30) + i * 16
        const phase = timeSec * speedFactor + i * 1.75

        const startY = yBase + Math.sin(phase) * amplitude * 0.45
        const cp1Y = yBase + Math.sin(phase + 1.2) * amplitude
        const cp2Y = yBase + Math.cos(phase + 0.7) * amplitude
        const endY = yBase + Math.sin(phase + 2.1) * amplitude * 0.45

        const trailGrad = ctx.createLinearGradient(0, yBase - amplitude, width, yBase + amplitude)
        if (dark) {
          trailGrad.addColorStop(0, 'rgba(30, 126, 160, 0)')
          trailGrad.addColorStop(0.3, i % 2 === 0 ? 'rgba(77, 182, 214, 0.32)' : 'rgba(169, 228, 247, 0.24)')
          trailGrad.addColorStop(0.7, 'rgba(77, 182, 214, 0.28)')
          trailGrad.addColorStop(1, 'rgba(11, 42, 61, 0)')
        } else {
          trailGrad.addColorStop(0, 'rgba(30, 126, 160, 0)')
          trailGrad.addColorStop(0.35, i % 2 === 0 ? 'rgba(30, 126, 160, 0.24)' : 'rgba(77, 182, 214, 0.28)')
          trailGrad.addColorStop(0.7, 'rgba(77, 182, 214, 0.18)')
          trailGrad.addColorStop(1, 'rgba(230, 248, 255, 0)')
        }

        // Soft outer atmospheric ribbon
        if (isLanding) {
          ctx.beginPath()
          ctx.moveTo(0, startY)
          ctx.bezierCurveTo(width * 0.33, cp1Y, width * 0.66, cp2Y, width, endY)
          ctx.strokeStyle = trailGrad
          ctx.globalAlpha = dark ? 0.35 : 0.4
          ctx.lineWidth = 10 - i * 1.5
          ctx.stroke()
          ctx.globalAlpha = 1
        }

        // Crisp luminous core trail
        ctx.beginPath()
        ctx.moveTo(0, startY)
        ctx.bezierCurveTo(width * 0.33, cp1Y, width * 0.66, cp2Y, width, endY)
        ctx.strokeStyle = trailGrad
        ctx.lineWidth = isLanding ? 2.4 - i * 0.3 : 1.6
        ctx.stroke()
      }
    }

    const drawParticles = (timeSec, advance) => {
      const isLanding = variantRef.current === 'landing'
      const speedScale = isLanding ? 1 : 0.65
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i]
        if (advance) {
          p.x += p.speedX * speedScale
          p.y += p.speedY * speedScale
          if (p.y < -12) p.y = height + 12
          if (p.x < -12) p.x = width + 12
          if (p.x > width + 12) p.x = -12
        }

        const pulse = 0.65 + 0.35 * Math.sin(timeSec * 1.4 + p.phase)
        const opacity = p.alpha * pulse

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = dark
          ? `rgba(169, 228, 247, ${opacity.toFixed(3)})`
          : `rgba(30, 126, 160, ${(opacity * 0.75).toFixed(3)})`
        ctx.fill()
      }
    }

    const renderFrame = (timestamp, advance = true) => {
      const timeSec = timestamp * 0.001
      drawAtmosphere()
      drawLightTrails(timeSec)
      drawParticles(timeSec, advance)
    }

    const stopLoop = () => {
      if (frameId) {
        cancelAnimationFrame(frameId)
        frameId = 0
      }
    }

    const startLoop = () => {
      stopLoop()
      if (reducedMotion || document.hidden) {
        renderFrame(0, false)
        return
      }
      const tick = now => {
        renderFrame(now, true)
        frameId = requestAnimationFrame(tick)
      }
      frameId = requestAnimationFrame(tick)
    }

    const handleResize = () => {
      setupSize()
      if (reducedMotion || document.hidden) renderFrame(0, false)
    }

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop()
      } else {
        startLoop()
      }
    }

    const handleMotionChange = event => {
      reducedMotion = event.matches
      startLoop()
    }

    setupSize()
    startLoop()

    window.addEventListener('resize', handleResize, { passive: true })
    document.addEventListener('visibilitychange', handleVisibility)
    motionQuery.addEventListener('change', handleMotionChange)

    return () => {
      stopLoop()
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('visibilitychange', handleVisibility)
      motionQuery.removeEventListener('change', handleMotionChange)
    }
  }, [dark])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
