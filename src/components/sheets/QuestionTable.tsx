"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { FileText } from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { NoteEditor } from "@/components/sheets/NoteEditor"
import { TagInput } from "@/components/sheets/TagInput"
import { cn } from "@/lib/utils"

export function QuestionTable({ initialQuestions }: { initialQuestions: any[] }) {
  const [questions, setQuestions] = useState(initialQuestions)
  const [availableTags, setAvailableTags] = useState<string[]>([])

  useEffect(() => {
    fetch('/api/tags').then(res => res.json()).then(data => {
      if (data.tags) {
        setAvailableTags(data.tags.map((t: any) => t.name))
      }
    })
  }, [])

  const handleUpdate = async (questionId: string, data: any) => {
    // Optimistic update
    setQuestions(prev => prev.map(q => {
      if (q.id === questionId) {
        const metadata = q.metadata[0] || {}
        return {
          ...q,
          metadata: [{ ...metadata, ...data }]
        }
      }
      return q
    }))

    try {
      await fetch(`/api/questions/${questionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
    } catch (e) {
      console.error("Failed to update question", e)
      // Revert in case of error is better handled with react-query, but keeping it simple
    }
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-[100px]">Status</TableHead>
          <TableHead>Question</TableHead>
          <TableHead className="w-[150px]">Difficulty</TableHead>
          <TableHead className="w-[200px]">Tags</TableHead>
          <TableHead className="w-[80px] text-center">Notes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {questions.map((q) => {
          const metadata = q.metadata[0] || { status: "Later", difficulty: "Medium", notesMd: "" }
          const hasNotes = Boolean(metadata.notesMd?.trim() && metadata.notesMd !== "<p></p>")
          
          return (
            <TableRow key={q.id}>
              <TableCell>
                <Select 
                  value={metadata.status || "Later"} 
                  onValueChange={(val) => handleUpdate(q.id, { status: val })}
                >
                  <SelectTrigger className="w-[110px] h-8 text-xs border-none bg-muted/50">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="Later">Later</SelectItem>
                    <SelectItem value="Mark for Review">Review</SelectItem>
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell className="font-medium">
                <a href={q.link} target="_blank" rel="noreferrer" className="hover:underline text-primary">
                  {q.name}
                </a>
              </TableCell>
              <TableCell>
                <Select 
                  value={metadata.difficulty || "Medium"} 
                  onValueChange={(val) => handleUpdate(q.id, { difficulty: val })}
                >
                  <SelectTrigger className="w-[100px] h-8 text-xs">
                    <SelectValue placeholder="Difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Easy">Easy</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Hard">Hard</SelectItem>
                    <SelectItem value="Unique">Unique</SelectItem>
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell>
                <TagInput
                  selectedTags={q.tags.map((qt: any) => qt.tag?.name || qt.name).filter(Boolean)}
                  availableTags={availableTags}
                  onChange={(newTags) => {
                    setQuestions(prev => prev.map(oldQ => {
                      if (oldQ.id === q.id) {
                        return {
                          ...oldQ,
                          tags: newTags.map(name => ({ tag: { name } }))
                        }
                      }
                      return oldQ
                    }))
                    handleUpdate(q.id, { tags: newTags })
                    
                    const newlyCreated = newTags.filter(t => !availableTags.includes(t))
                    if (newlyCreated.length > 0) {
                      setAvailableTags(prev => [...prev, ...newlyCreated])
                    }
                  }}
                />
              </TableCell>
              <TableCell className="text-center">
                <NoteDialog 
                  question={q} 
                  metadata={metadata} 
                  hasNotes={hasNotes} 
                  onSave={(notesMd) => handleUpdate(q.id, { notesMd })} 
                />
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

function NoteDialog({ question, metadata, hasNotes, onSave }: { question: any, metadata: any, hasNotes: boolean, onSave: (val: string) => Promise<void> }) {
  const [open, setOpen] = useState(false)
  const [content, setContent] = useState(metadata.notesMd || "")
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    await onSave(content)
    setIsSaving(false)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "h-8 w-8 flex items-center justify-center", hasNotes ? "text-primary opacity-100" : "text-muted-foreground opacity-40 hover:opacity-100")}
      >
        <FileText className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Notes for {question.name}</DialogTitle>
          <DialogDescription>
            Write your algorithm approach, complexities, or edge cases.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          <NoteEditor 
            content={content} 
            onChange={setContent} 
            onSave={handleSave} 
            isSaving={isSaving} 
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
