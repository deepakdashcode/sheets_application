"use client"

import * as React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"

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
import { Button } from "@/components/ui/button"

export function TestInterface({ testId, initialQuestions }: { testId: string, initialQuestions: any[] }) {
  const [questions, setQuestions] = useState(initialQuestions)
  const [submitting, setSubmitting] = useState(false)
  const router = useRouter()

  const handleUpdate = async (testQuestionId: string, status: string) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === testQuestionId) {
        return { ...q, resultStatus: status }
      }
      return q
    }))

    try {
      await fetch(`/api/tests/${testId}/submit`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testQuestionId, resultStatus: status }),
      })
    } catch (e) {
      console.error("Failed to update status", e)
    }
  }

  const handleFinish = () => {
    router.push(`/analytics`)
  }

  return (
    <div className="flex flex-col space-y-4 p-4">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[150px]">Result</TableHead>
            <TableHead>Question</TableHead>
            <TableHead className="w-[150px]">Original Difficulty</TableHead>
            <TableHead className="w-[200px]">Tags</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {questions.map((tq) => {
            const q = tq.question
            const metadata = q.metadata[0] || { difficulty: "Medium" }
            
            return (
              <TableRow key={tq.id}>
                <TableCell>
                  <Select 
                    value={tq.resultStatus || "Pending"} 
                    onValueChange={(val) => handleUpdate(tq.id, val)}
                  >
                    <SelectTrigger className="w-[140px] h-8 text-xs border-none bg-muted/50">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending" disabled>Pending</SelectItem>
                      <SelectItem value="Done">Done</SelectItem>
                      <SelectItem value="Partially Done">Partially Done</SelectItem>
                      <SelectItem value="Failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="font-medium">
                  <a href={q.link} target="_blank" rel="noreferrer" className="hover:underline text-primary">
                    {q.name}
                  </a>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{metadata.difficulty || "Medium"}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1 flex-wrap">
                    {q.tags.length === 0 ? (
                      <span className="text-xs text-muted-foreground italic">No tags</span>
                    ) : (
                      q.tags.map((qt: any) => (
                        <Badge key={qt.tag.id} variant="secondary" className="text-[10px]">
                          {qt.tag.name}
                        </Badge>
                      ))
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      
      <div className="flex justify-end pt-4 border-t">
        <Button onClick={handleFinish} disabled={submitting}>
          Finish & View Results
        </Button>
      </div>
    </div>
  )
}
