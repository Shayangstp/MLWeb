import React, { useState, useMemo } from "react"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SelectItemType } from "@/types/mainTypes"
import { cn } from "@/lib/utils"

interface Props {
  label?: string
  items: SelectItemType[]
  placeholder?: string
  disabled?: boolean
  className?: string
  value?: string | number
  valueType?: "label" | "value"
  defaultValue?: string | number
  onChange?: (label?: string, value?: string | number) => void
  onFocus?: () => void
  hasSearch?: boolean
  onBlur?: () => void
  loading?: boolean
}

const ShadSelect = React.forwardRef<HTMLButtonElement, Props>(
  (
    {
      label,
      value,
      items,
      placeholder,
      disabled,
      className,
      valueType = "label",
      defaultValue,
      onChange,
      onFocus,
      hasSearch = false,
      onBlur,
      // loading = false,
    },
    ref,
  ) => {
    const [search, setSearch] = useState("")
    const filteredItems = useMemo(() => {
      if (!hasSearch || !search.trim()) return items
      const lowerSearch = search.toLowerCase()
      return items.filter(
        (item) =>
          item.label.toLowerCase().includes(lowerSearch) || item.value.toString().toLowerCase().includes(lowerSearch),
      )
    }, [items, search, hasSearch])

    const handleValueChange = (selectedValue: string) => {
      const selectedItem = items.find((item) =>
        valueType === "label" ? item.label.toString() === selectedValue : item.value.toString() === selectedValue,
      )

      if (onChange && selectedItem) {
        onChange(selectedItem.label, selectedItem.value)
      }
    }

    const selectedLabel =
      items.find((item) =>
        valueType === "label"
          ? item.label.toString() === value?.toString()
          : item.value.toString() === value?.toString(),
      )?.label || ""

    return (
      <Select
        disabled={disabled}
        value={value?.toString() || ""}
        defaultValue={defaultValue?.toString()}
        onValueChange={handleValueChange}
      >
        <SelectTrigger
          ref={ref}
          className={cn("text-additional-600 font-light bg-additional-1 dark:bg-additional-100 border-additional-100", className)}
          onFocus={onFocus}
          onBlur={onBlur}
        >
          <SelectValue
            // className={cn(loading ? "text-primary-500" : "text-additional-600", "text-sm")}
            className="text-red-500"
            placeholder={selectedLabel || placeholder || "Select an option"}
          />
        </SelectTrigger>
        <SelectContent>
          {hasSearch && (
            <div className="sticky -top-1 z-10">
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                className=" bg-additional-50 text-additional-600 w-full border-b border-additional-300 px-2 py-1 text-sm focus:outline-none "
                autoFocus
              />
            </div>
          )}
          <SelectGroup>
            {label && <SelectLabel className="text-xs text-additional-500">{label}</SelectLabel>}

            {filteredItems.length > 0 ? (
              filteredItems.map((item, index) => (
                <SelectItem
                  key={index + 1}
                  value={item[valueType].toString()}
                  className="text-additional-600"
                >
                  {item.label}
                </SelectItem>
              ))
            ) : (
              <div className="p-2 text-center text-sm text-additional-500">No options found</div>
            )}
          </SelectGroup>
        </SelectContent>
      </Select>
    )
  },
)

ShadSelect.displayName = "ShadSelect"

export default ShadSelect
