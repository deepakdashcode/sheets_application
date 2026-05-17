"use client"

import * as React from "react"
import { X, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface TagInputProps {
  selectedTags: string[]
  onChange: (tags: string[]) => void
  availableTags: string[]
  placeholder?: string
}

export function TagInput({ selectedTags, onChange, availableTags, placeholder = "Add tag..." }: TagInputProps) {
  const [open, setOpen] = React.useState(false)
  const [inputValue, setInputValue] = React.useState("")

  const handleUnselect = (tag: string) => {
    onChange(selectedTags.filter((t) => t !== tag))
  }

  const handleSelect = (tag: string) => {
    if (!selectedTags.includes(tag)) {
      onChange([...selectedTags, tag])
    }
    setInputValue("")
    setOpen(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim() !== "") {
      e.preventDefault()
      handleSelect(inputValue.trim().toLowerCase())
    }
  }

  const selectables = availableTags.filter((t) => !selectedTags.includes(t))

  return (
    <div className="flex flex-wrap gap-1 items-center">
      {selectedTags.map((tag) => (
        <Badge key={tag} variant="secondary" className="text-[10px] flex items-center gap-1">
          {tag}
          <div
            className="cursor-pointer rounded-full hover:bg-muted-foreground/20 p-0.5"
            onClick={() => handleUnselect(tag)}
          >
            <X className="h-3 w-3" />
          </div>
        </Badge>
      ))}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-6 gap-1 px-2 text-xs hover:bg-transparent")}>
          <Plus className="h-3 w-3" /> Add
        </PopoverTrigger>
        <PopoverContent className="w-[200px] p-0" align="start">
          <Command>
            <CommandInput 
              placeholder={placeholder} 
              value={inputValue}
              onValueChange={setInputValue}
              onKeyDown={handleKeyDown}
            />
            <CommandList>
              <CommandEmpty>
                {inputValue.trim() !== "" ? (
                  <div 
                    className="p-2 text-sm cursor-pointer hover:bg-muted"
                    onClick={() => handleSelect(inputValue.trim().toLowerCase())}
                  >
                    Create "{inputValue.trim()}"
                  </div>
                ) : (
                  "No tags found."
                )}
              </CommandEmpty>
              <CommandGroup>
                {selectables.map((tag) => (
                  <CommandItem
                    key={tag}
                    onSelect={() => handleSelect(tag)}
                  >
                    {tag}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
