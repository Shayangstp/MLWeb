import * as React from "react";
import type { DateRange } from "react-day-picker";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type Props = {
  value?: DateRange;
  onChange: (range: DateRange | undefined) => void;

  label?: string;
  placeholder?: string;
  className?: string;

  disabled?: boolean;
  numberOfMonths?: 1 | 2;
  align?: "start" | "center" | "end";

  /** If true, shows a small "Clear" button under the picker */
  clearable?: boolean;

  /** Optional: disable specific dates */
  disabledDates?: (date: Date) => boolean;
};

const ShadDatePickerRange: React.FC<Props> = ({
  value,
  onChange,

  label,
  placeholder = "Pick a date range",
  className,

  disabled,
  numberOfMonths = 2,
  align = "start",
  clearable = true,

  disabledDates,
}) => {
  const text = React.useMemo(() => {
    if (!value?.from) return placeholder;
    if (value.to) return `${format(value.from, "LLL dd, y")} - ${format(value.to, "LLL dd, y")}`;
    return format(value.from, "LLL dd, y");
  }, [value, placeholder]);

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label ? <div className="text-xs text-additional-500">{label}</div> : null}

      <Popover>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            className={cn(
              "w-full justify-start text-left bg-additional-1 border-additional-100 hover:bg-additional-1 active:bg-additional-1 active:text-additional-400 font-thin",
              !value?.from && "text-additional-400",
            )}
          >
            <CalendarIcon className="h-4 w-4 stroke-1" />
            {text}
          </Button>
        </PopoverTrigger>

        <PopoverContent align={align} className="w-auto p-0">
          <Calendar
            // className="bg-additional-1 shadow-md rounded-lg"
            initialFocus
            mode="range"
            numberOfMonths={numberOfMonths}
            defaultMonth={value?.from}
            selected={value}
            onSelect={onChange}
            disabled={disabledDates}
          />
        </PopoverContent>
      </Popover>

      {clearable && value?.from ? (
        <Button
          type="button"
          variant="ghost"
          className="h-7 justify-start px-0 text-xs text-additional-500"
          onClick={() => onChange(undefined)}
        >
          Clear
        </Button>
      ) : null}
    </div>
  );
};

export default ShadDatePickerRange;
export type { DateRange };
