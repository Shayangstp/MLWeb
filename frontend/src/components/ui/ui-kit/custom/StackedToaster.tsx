import React, { useEffect } from "react"
import { cn } from "@/lib/utils"
import toastLib, { useToaster, resolveValue, ToastPosition, Toast } from "react-hot-toast"

// ---- toast bg class ----
const getToastBgClass = (toast: Toast | undefined) => {
  if (!toast || !toast.style || !toast.style.backgroundColor) {
    return "bg-additional-1"
  }

  return String(toast.style.backgroundColor)
}

// ---- toast position ----
const getToastPosition = (toast: Toast): ToastPosition => {
  return (toast.position as ToastPosition) || "top-center"
}

// ---- toast position styles ----
const getPositionStyle = (position: ToastPosition): React.CSSProperties => {
  switch (position) {
    case "top-left":
      return { top: 16, left: 16 }
    case "top-right":
      return { top: 16, right: 16 }
    case "bottom-left":
      return { bottom: 30, left: 16 }
    case "bottom-right":
      return { bottom: 30, right: 16 }
    case "bottom-center":
      return { bottom: 30, left: "50%", transform: "translateX(-50%)" }
    case "top-center":
    default:
      return { top: 40, left: "50%", transform: "translateX(-50%)" }
  }
}

type PositionedStackProps = {
  position: ToastPosition
  toasts: Toast[]
  startPause: () => void
  endPause: () => void
}

// ---- positioned stack ----

const PositionedStack: React.FC<PositionedStackProps> = ({ position, toasts, startPause, endPause }) => {
  const visibleToasts = toasts.slice(0, 3)
  const frontToast = visibleToasts[0]
  const secondToast = visibleToasts[1]
  const thirdToast = visibleToasts[2]

  const queueSize = visibleToasts.length

  useEffect(() => {
    if (!frontToast) return

    const timeout = setTimeout(() => {
      toastLib.dismiss(frontToast.id)
    }, 3000)

    return () => clearTimeout(timeout)
  }, [frontToast?.id])

  if (!frontToast) return null

  const message = resolveValue(frontToast.message, frontToast)
  const positionStyle = getPositionStyle(position)

  return (
    <div
      style={{
        position: "fixed",
        zIndex: 9999,
        pointerEvents: "none",
        ...positionStyle,
      }}
      onMouseEnter={startPause}
      onMouseLeave={endPause}
    >
      <div
        {...frontToast.ariaProps}
        style={{ position: "relative", pointerEvents: "auto" }}
      >
        <div className="pointer-events-none">
          {/* 2nd toast (middle fake card) */}
          <div
            className={cn(
              "absolute inset-x-2 top-6 h-9 rounded-lg shadow-md -z-10",
              "transition-all duration-200",
              getToastBgClass(secondToast),
              queueSize >= 2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1",
            )}
          />

          {/* 3rd toast (back fake card) */}
          <div
            className={cn(
              "absolute inset-x-4 top-8 h-9 rounded-lg shadow-sm -z-20",
              "transition-all duration-200",
              getToastBgClass(thirdToast),
              queueSize >= 3 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1",
            )}
          />
        </div>

        {/* front toast */}
        <div
          key={frontToast.id}
          className={cn("relative z-10 animate-slideIn rounded-lg pointer-events-auto", getToastBgClass(frontToast))}
        >
          {message}
        </div>
      </div>
    </div>
  )
}

// ---- stacked toaster ----

export const StackedToaster: React.FC = () => {
  const { toasts, handlers } = useToaster()
  const { startPause, endPause } = handlers

  // only visible toasts
  const activeToasts = toasts.filter((t) => t.visible)

  // group by position (like default react-hot-toast)
  const positions: ToastPosition[] = [
    "top-left",
    "top-center",
    "top-right",
    "bottom-left",
    "bottom-center",
    "bottom-right",
  ]

  const groups = positions.map((pos) => ({
    position: pos,
    toasts: activeToasts.filter((t) => getToastPosition(t) === pos),
  }))

  return (
    <>
      {groups.map((group, index) =>
        group.toasts.length ? (
          <PositionedStack
            key={group.position ?? index}
            // default position
            position={group.position ?? "top-center"}
            toasts={group.toasts}
            startPause={startPause}
            endPause={endPause}
          />
        ) : null,
      )}
    </>
  )
}
