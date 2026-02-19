'use client'
import * as React from 'react'
import { X } from 'lucide-react'
import { IconArrowDown } from '@/assets/svg'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { H4 } from './typography'

export interface Option {
    value: string
    label: string
}

interface MultiSelectProps {
    options: Option[]
    label: string
    selectedValues: string[]
    onChange: (values: string[]) => void
}

export const MultiSelect = ({ options, label, selectedValues, onChange }: MultiSelectProps) => {
    const [open, setOpen] = React.useState(false)

    const selectedItems = options.filter((option) => selectedValues.includes(option.value))

    const toggleItem = (value: string) => {
        onChange(
            selectedValues.includes(value)
                ? selectedValues.filter((item) => item !== value)
                : [...selectedValues, value],
        )
    }

    const removeItem = (value: string) => {
        onChange(selectedValues.filter((item) => item !== value))
    }

    return (
        <div className='flex flex-col gap-2'>
            <H4 className='text-additional-400'>{label}</H4>
            <Popover
                open={open}
                onOpenChange={setOpen}
            >
                <PopoverTrigger asChild>
                    <Button
                        variant='outline'
                        role='combobox'
                        aria-expanded={open}
                        className='w-full justify-between border-[#F3F5F8] bg-white text-[#7B8492] hover:bg-slate-100/30'
                    >
                        {selectedValues.length === 0 ? 'Select' : `${selectedValues.length} selected`}
                        <IconArrowDown className='w-3 text-additional-400 transition-transform group-data-[state=open]:rotate-180' />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className='mt-2 w-[290px] p-0'>
                    <Command>
                        <CommandInput
                            placeholder='Search devices...'
                            className='h-9'
                        />
                        <CommandList>
                            <CommandEmpty>No devices found.</CommandEmpty>
                            <CommandGroup>
                                {options.map((option) => (
                                    <CommandItem
                                        key={option.value}
                                        onSelect={() => toggleItem(option.value)}
                                    >
                                        <div className='flex w-full items-center gap-2'>
                                            <Checkbox
                                                checked={selectedValues.includes(option.value)}
                                                className='border-[#B0B7C0]'
                                            />
                                            {option.label}
                                        </div>
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
            {selectedItems.length > 0 && (
                <div className='flex flex-wrap gap-1'>
                    {selectedItems.map((item) => (
                        <Badge
                            key={item.value}
                            variant='secondary'
                            className='flex items-center gap-1 bg-[#F3F5F8] text-[#59626F]'
                        >
                            {item.label}
                            <button
                                type='button'
                                className='ml-1 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2'
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        removeItem(item.value)
                                    }
                                }}
                                onMouseDown={(e) => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                }}
                                onClick={() => removeItem(item.value)}
                            >
                                <X className='h-3 w-3 text-muted-foreground hover:text-foreground' />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}
        </div>
    )
}
