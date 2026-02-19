import React, { Fragment, useEffect, useRef, useState } from "react"

interface SvgLoadingOverlayProps {
  isLoading: boolean
}

const MapSVGLoadingOverly: React.FC<SvgLoadingOverlayProps> = ({ isLoading }) => {
  const [progress, setProgress] = useState(0)
  const [showLoader, setShowLoader] = useState(false)
  const progressRef = useRef(0)

  useEffect(() => {
    let intervalId: number | null = null
    let hideTimeoutId: number | null = null

    if (isLoading) {
      // Start a new loading session
      setShowLoader(true)
      setProgress(0)
      progressRef.current = 0

      // Fake progress up to 99%
      intervalId = window.setInterval(() => {
        setProgress((prev) => {
          const next = prev >= 99 ? 99 : prev + 2
          progressRef.current = next
          return next
        })
      }, 80) // speed of fill
    } else {
      // ---- finish and hide ----
      if (progressRef.current < 100) {
        // Finish to 100%
        setProgress(100)
        progressRef.current = 100

        hideTimeoutId = window.setTimeout(() => {
          setShowLoader(false)
          setProgress(0)
          progressRef.current = 0
        }, 300) // small delay so 100% is visible
      } else {
        setShowLoader(false)
      }
    }

    return () => {
      if (intervalId !== null) window.clearInterval(intervalId)
      if (hideTimeoutId !== null) window.clearTimeout(hideTimeoutId)
    }
  }, [isLoading])

  if (!showLoader) return null

  return (
    <Fragment>
      {/* Backdrop overlay */}
      <div className="absolute inset-0 z-10 bg-white/40 backdrop-blur-[1px] pointer-events-none" />

      {/* Top progress bar */}
      <div className="absolute top-0 left-0 right-0 z-20 h-1.5 bg-additional-200/80 overflow-hidden rounded-t-md">
        <div
          className="h-full bg-primary-300 transition-[width] duration-120"
          style={{ width: `${progress}%` }}
        />
      </div>
    </Fragment>
  )
}

export default MapSVGLoadingOverly
