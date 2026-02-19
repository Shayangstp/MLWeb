import * as React from "react"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

type Side = "top" | "right" | "bottom" | "left"
type Align = "start" | "center" | "end"

export type ShadTooltipProps = {
  content: React.ReactNode
  children?: React.ReactElement | null
  detectTruncation?: boolean
  disabled?: boolean
  side?: Side
  align?: Align
  delayDuration?: number
  className?: string
  id?: string
}

export function ShadTooltip({
  content,
  children,
  detectTruncation = false,
  disabled = false,
  side = "top",
  align = "center",
  id,
  delayDuration = 150,
  className,
}: ShadTooltipProps) {
  // If no valid child, render nothing
  if (!React.isValidElement(children)) return null

  const childRef = React.useRef<Element | null>(null)
  const [truncated, setTruncated] = React.useState(false)

  function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined>) {
    return (value: T) => {
      refs.forEach((ref) => {
        if (!ref) return
        if (typeof ref === "function") ref(value)
        else (ref as React.MutableRefObject<T | null>).current = value
      })
    }
  }

  const measureTruncation = React.useCallback(() => {
    if (!detectTruncation || !childRef.current) return
    if (childRef.current instanceof HTMLElement) {
      const el = childRef.current
      setTruncated(el.scrollWidth > el.clientWidth)
    } else {
      setTruncated(false)
    }
  }, [detectTruncation])

  // Effect: measure now + on next frame; re-run when content or child identity changes
  React.useEffect(() => {
    measureTruncation()
    const raf = requestAnimationFrame(measureTruncation)
    return () => cancelAnimationFrame(raf)
  }, [measureTruncation, content, children])

  // Optional: keep in sync on resize
  React.useEffect(() => {
    if (!detectTruncation || !(childRef.current instanceof HTMLElement)) return
    const ro = new ResizeObserver(measureTruncation)
    ro.observe(childRef.current)
    return () => ro.disconnect()
  }, [detectTruncation, measureTruncation])

  // Clone child: attach ref and handler
  const child = React.cloneElement(
    children as React.ReactElement<any>,
    {
      ref: mergeRefs((children as any).ref, childRef) as any,
      onMouseEnter: (e: React.MouseEvent) => {
        ;(children.props as any)?.onMouseEnter?.(e)
        measureTruncation()
      },
    } as any,
  )

  const shouldShow = !disabled && (!detectTruncation || truncated)
  if (!shouldShow) return child

  return (
    <TooltipProvider delayDuration={delayDuration}>
      <Tooltip>
        <TooltipTrigger asChild>{child}</TooltipTrigger>
        <TooltipContent
          id={id}
          side={side}
          align={align}
          className={cn(
            "z-[9999] rounded-md bg-primary-500 text-additional-1 dark:text-additional-800 text-xs px-2 py-1 shadow-lg",
            "whitespace-pre-wrap max-w-[28rem]",
            className,
          )}
        >
          {content}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export default ShadTooltip
