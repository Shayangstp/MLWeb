import React, { cloneElement } from "react"
import { Slot, Slottable } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { IconLoading } from "@/assets/svg"
import { h2Variants, h5Variants, pVariants } from "./typography"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-base font-normal ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-primary-500 text-additional-1 hover:bg-primary-400 active:bg-primary-500 disabled:bg-additional-300",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-primary-500 bg-background text-primary-500 dark:text hover:bg-primary-50 active:bg-primary-500 active:text-additional-50 disabled:border-additional-300 disabled:bg-additional-200 disabled:text-additional-300",
        secondary: "hover:bg-secondary/80 bg-secondary text-secondary-foreground",
        ghost: "text-primary-500 hover:text-primary-400 active:text-primary-500 disabled:text-additional-300",
        link: "text-primary-500 underline-offset-4 hover:underline",
      },
      size: {
        default: cn("h-10 px-4 py-2", h5Variants),
        sm: cn("h-8 px-3", pVariants),
        lg: cn("h-13 rounded-xlg px-5", h2Variants),
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

enum IconSize {
  default = 24,
  lg = 26,
  sm = 20,
  icon = 24,
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  loading?: boolean
  icon?: JSX.Element
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, loading, icon, variant, children, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    const iconSize = size ? IconSize[size] : IconSize["default"]

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }), "data-[loading=true]:pointer-events-none")}
        ref={ref}
        data-loading={loading}
        {...props}
      >
        {loading ? (
          <IconLoading
            width={iconSize}
            className="animate-spin stroke-current duration-1000"
          />
        ) : icon ? (
          cloneElement(icon, {
            ...icon.props,
            className: icon.props["className"] + " stroke-current",
            width: iconSize,
          })
        ) : null}
        <Slottable>{children}</Slottable>
      </Comp>
    )
  },
)
Button.displayName = "Button"

export { Button, buttonVariants }
