import * as React from "react"

import { cn } from "@/lib/utils"
import { InputLabel } from "./typography"
import { FieldError } from "@/components/ui/custom/FieldError"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  labelClassName?: string
  error?: string
}
const InputVariants =
  "flex h-10 w-full bg-additional-1 dark:bg-additional-100 rounded-lg border border-additional-200  p-3 text-additional-600 transition-colors duration-200 placeholder:text-sm placeholder:font-light placeholder:text-additional-400 focus:border-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:border-additional-200 disabled:bg-additional-200 aria-[errormessage]:border-error-500  hover:enabled:[&:not(:focus)]:bg-primary-50"

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, id, error, label, labelClassName, ...props }, ref) => {
    return (
      <div className="flex w-full flex-col gap-2">
        {label ? (
          <InputLabel
            className={cn("text-additional-500 text-base", labelClassName)}
            htmlFor={id}
          >
            {label}
          </InputLabel>
        ) : null}
        <input
          className={cn(InputVariants, "text-sm font-light", className)}
          aria-errormessage={error}
          {...{ id, type, ref, ...props }}
        />

        {error ? <FieldError message={error} /> : null}
      </div>
    )
  },
)
Input.displayName = "Input"

export { Input, InputVariants }
