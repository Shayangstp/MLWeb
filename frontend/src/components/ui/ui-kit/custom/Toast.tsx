import toast, { ToastPosition } from "react-hot-toast"
import { IconCircleClose } from "@/assets/svg"
import { H4 } from "@/components/ui/typography"

const baseToastClasses =
  "max-w-md w-full pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-lg shadow-[0_4px_12px_rgba(15,23,42,0.12)]"

export const successMessage = (message: string, position?: ToastPosition) => {
  return toast.custom(
    (t) => (
      <div className={`${t.visible ? "animate-slideIn bg-success-50" : ""} ${baseToastClasses}`}>
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-success-100">
          <span className="text-sm font-semibold text-success-600">!</span>
        </div>
        <H4 className="flex-1 font-light text-sm md:text-base text-success-700 dark:text-additional-700">{message}</H4>
        <button
          type="button"
          className="flex items-center justify-center rounded-full transition"
          onClick={(e) => {
            e.preventDefault()
            toast.dismiss(t.id)
          }}
        >
          <IconCircleClose className="h-6 w-6 stroke-success-400" />
        </button>
      </div>
    ),
    {
      duration: Infinity,
      removeDelay: 50,
      style: {
        backgroundColor: "bg-success-50",
      },
      position: position || "top-center",
    },
  )
}

export const errorMessage = (message: string, position?: ToastPosition) => {
  return toast.custom(
    (t) => (
      <div className={`${t.visible ? " bg-error-50 duration-100" : ""} ${baseToastClasses}`}>
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-error-100">
          <span className="text-sm font-semibold text-error-600">!</span>
        </div>
        <H4 className="flex-1 font-light text-sm md:text-base text-error-700 dark:text-additional-700">{message}</H4>
        <button
          type="button"
          className="flex font-light items-center justify-center rounded-full transition"
          onClick={(e) => {
            e.preventDefault()
            toast.dismiss(t.id)
          }}
        >
          <IconCircleClose className="h-6 w-6 stroke-error-400 stroke-1" />
        </button>
      </div>
    ),
    {
      duration: Infinity,
      removeDelay: 50,
      style: {
        backgroundColor: "bg-error-50",
      },
      position: position || "top-center",
    },
  )
}
