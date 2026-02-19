import * as React from "react"
import * as SwitchPrimitives from "@radix-ui/react-switch"
import { cn } from "@/lib/utils"
import { Label } from "./label"

interface SwitchProps extends React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root> {
  thumbClassName?: string
  label?: string
  labelPosition?: "left" | "right"
  labelClassName?: string
  size?: "sm" | "md" | "lg"
}

const sizeClasses = {
  sm: {
    switch: "w-9 h-4",
    thumb: "w-3 h-3",
  },
  md: {
    switch: "w-11 h-6",
    thumb: "w-5 h-5",
  },
  lg: {
    switch: "w-14 h-8",
    thumb: "w-6 h-6 data-[state=checked]:translate-x-7 data-[state=unchecked]:translate-x-0 ",
  },
}

const Switch = React.forwardRef<React.ElementRef<typeof SwitchPrimitives.Root>, SwitchProps>(
  ({ className, thumbClassName, label, labelPosition = "right", labelClassName, size = "md", ...props }, ref) => {
    const autoId = React.useId()
    const id = `switch-${autoId}`

    const { switch: switchSize, thumb: thumbSize } = sizeClasses[size]

    return (
      <div className="flex items-center gap-2">
        {label && labelPosition === "left" && (
          <Label
            className={cn("text-sm font-thin text-additional-5", labelClassName)}
            htmlFor={id}
          >
            {label}
          </Label>
        )}
        <SwitchPrimitives.Root
          id={id}
          className={cn(
            "peer inline-flex items-center rounded-full border-2 border-transparent cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary-500 data-[state=unchecked]:bg-additional-300",
            switchSize,
            className,
          )}
          ref={ref}
          {...props}
        >
          <SwitchPrimitives.Thumb
            className={cn(
              "pointer-events-none block rounded-full bg-additional-50 shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0",
              thumbSize,
              thumbClassName,
            )}
          />
        </SwitchPrimitives.Root>
        {label && labelPosition === "right" && (
          <Label
            className={cn(
              "text-sm font-thin cursor-pointer",
              props.checked ? "text-primary-500 dark:text-primary-700" : "text-additional-400",
              labelClassName,
            )}
            htmlFor={id}
          >
            {label}
          </Label>
        )}
      </div>
    )
  },
)

Switch.displayName = SwitchPrimitives.Root.displayName
export { Switch }
