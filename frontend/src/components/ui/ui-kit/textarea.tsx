import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "./label"

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  labelClassName?: string
  optional?: boolean
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, labelClassName, optional, id, ...props }, ref) => {
    return (
      <div className={cn("flex flex-col gap-2", className)}>
        {label && (
          <Label
            htmlFor={id}
            className={cn("text-sm font-thin text-additional-500", labelClassName)}
          >
            {label}
            {optional && <span className="md:text-sm text-xs ml-1 text-additional-400">{"(optional)"}</span>}
          </Label>
        )}
        <textarea
          className={cn(
            "flex min-h-[5rem] w-full rounded-md border border-additional-100 disabled:border-additional-100 bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-additional-400  focus-visible:outline-none transition-colors duration-200 focus-visible:none focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-additional-2 disabled:opacity-50 hover:enabled:[&:not(:focus)]:bg-primary-50",
            className,
          )}
          ref={ref}
          id={id}
          {...props}
        />
      </div>
    )
  },
)

Textarea.displayName = "Textarea"

export { Textarea }
