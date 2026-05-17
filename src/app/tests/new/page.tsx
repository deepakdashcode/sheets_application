"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { TagInput } from "@/components/sheets/TagInput"

export default function CreateTestPage() {
  const [name, setName] = useState("Daily Practice Test")
  const [easy, setEasy] = useState([1])
  const [medium, setMedium] = useState([2])
  const [hard, setHard] = useState([0])
  const [includeTags, setIncludeTags] = useState<string[]>([])
  const [excludeTags, setExcludeTags] = useState<string[]>([])
  const [availableTags, setAvailableTags] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/tags').then(res => res.json()).then(data => {
      if (data.tags) {
        setAvailableTags(data.tags.map((t: any) => t.name))
      }
    })
  }, [])

  const handleGenerate = async () => {
    if (!name.trim()) {
      setError("Test name is required")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch("/api/tests/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          easyCount: easy[0],
          mediumCount: medium[0],
          hardCount: hard[0],
          includeTags: includeTags,
          excludeTags: excludeTags
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate test")
      }

      router.push(`/tests/${data.testId}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Create Custom Test</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Test Parameters</CardTitle>
          <CardDescription>Select the difficulty distribution and tags for your practice session.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
          
          <div className="space-y-2">
            <Label>Test Name</Label>
            <Input value={name} onChange={e => setName(e.target.value)} />
          </div>

          <div className="space-y-4 pt-4">
            <h3 className="font-medium text-sm">Difficulty Distribution</h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <Label>Easy</Label>
                <span className="text-sm text-muted-foreground">{easy[0]}</span>
              </div>
              <Slider value={easy} onValueChange={setEasy} max={10} step={1} />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <Label>Medium</Label>
                <span className="text-sm text-muted-foreground">{medium[0]}</span>
              </div>
              <Slider value={medium} onValueChange={setMedium} max={10} step={1} />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <Label>Hard</Label>
                <span className="text-sm text-muted-foreground">{hard[0]}</span>
              </div>
              <Slider value={hard} onValueChange={setHard} max={10} step={1} />
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t">
            <div className="space-y-2">
              <Label>Include Tags</Label>
              <TagInput 
                selectedTags={includeTags} 
                availableTags={availableTags}
                onChange={setIncludeTags}
                placeholder="Select tags to include..."
              />
            </div>
            <div className="space-y-2">
              <Label>Exclude Tags</Label>
              <TagInput 
                selectedTags={excludeTags} 
                availableTags={availableTags}
                onChange={setExcludeTags}
                placeholder="Select tags to exclude..."
              />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleGenerate} className="w-full" disabled={loading}>
            {loading ? "Generating..." : "Generate Test"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
