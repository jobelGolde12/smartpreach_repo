'use client'

import { useEffect, useRef, useState } from 'react'

interface ScaledSlideProps {
  width: number
  height: number
  className?: string
  children: React.ReactNode
}

/**
 * Renders fixed-size slide markup inside a responsive, aspect-ratio box by
 * scaling it down. The slide itself is never stretched or reflowed.
 */
export default function ScaledSlide({ width, height, className = '', children }: ScaledSlideProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)

  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    const update = () => {
      if (element.clientWidth > 0) setScale(element.clientWidth / width)
    }
    update()

    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [width])

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-slate-100 dark:bg-zinc-800 ${className}`}
      style={{ aspectRatio: `${width} / ${height}` }}
      aria-hidden="true"
    >
      <div
        className="absolute top-0 left-0 origin-top-left pointer-events-none"
        style={{ width, height, transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  )
}
