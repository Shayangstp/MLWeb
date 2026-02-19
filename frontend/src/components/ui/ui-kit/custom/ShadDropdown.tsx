import React from "react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuItem } from "../dropdown-menu"
import { cn } from "@/lib/utils"

interface Item {
  label: string
  className?: string
  itemOnClick?: () => void
}

interface Props {
  trigger: React.ReactNode
  onClick?: () => void
  items: Item[]
  menuClassName?: string
}

const ShadDropdown: React.FC<Props> = ({ trigger, items, menuClassName, onClick }) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div className="cursor-pointer">{trigger}</div>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className={menuClassName}
        onClick={onClick}
      >
        {items.map((item, index) => {
          return (
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation()
                item.itemOnClick?.()
              }}
              key={index}
              className={cn("hover:bg-additional-50 cursor-pointer", item.className)}
            >
              {item.label}
            </DropdownMenuItem>
          )
        })}
        {/* <DropdownMenuSeparator /> */}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ShadDropdown
