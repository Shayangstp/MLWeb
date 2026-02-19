import { ElementRef, forwardRef } from "react"
import * as SwitchPrimitives from "@radix-ui/react-switch"
import { Switch } from "./switch"
import { P } from "./typography"
import { cn } from "@/lib/utils"

type ISwitchButton = {
  title?: string
} & React.ComponentPropsWithoutRef<typeof Switch>

const SwitchButton = forwardRef<ElementRef<typeof SwitchPrimitives.Root>, ISwitchButton>(
  ({ title, id, disabled, className, ...props }, ref) => {
    return (
      <label
        className="flex cursor-pointer select-none items-center justify-between rounded-lg px-2 py-1 text-additional-4 transition-colors duration-300 hover:bg-hover has-[button[data-state=checked]]:text-primary aria-disabled:pointer-events-none"
        htmlFor={id}
        aria-disabled={disabled}
      >
        <P className={cn("font-light", className)}>{title}</P>
        <Switch
          ref={ref}
          {...props}
          {...{ disabled }}
        />
      </label>
    )
  },
)

SwitchButton.displayName = "SwitchButton"

export default SwitchButton
