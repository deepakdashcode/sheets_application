"use client"

import * as React from "react"
import { useState, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { TagInput } from "@/components/sheets/TagInput"

export default function CreateTestPage() {
  const [name, setName] = useState("Daily Practice Test")
  const [totalQuestions, setTotalQuestions] = useState(10)
  
  // Percentages (weights)
  const [easyPct, setEasyPct] = useState<string>("20")
  const [mediumPct, setMediumPct] = useState<string>("40")
  const [hardPct, setHardPct] = useState<string>("20")
  const [uniquePct, setUniquePct] = useState<string>("20")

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

  // Calculate actual distribution
  const computedDistribution = useMemo(() => {
    const e = parseInt(easyPct) || 0
    const m = parseInt(mediumPct) || 0
    const h = parseInt(hardPct) || 0
    const u = parseInt(uniquePct) || 0
    const sum = e + m + h + u

    if (sum === 0 || totalQuestions <= 0) {
      return { easy: 0, medium: 0, hard: 0, unique: 0, easyW: 0, mediumW: 0, hardW: 0, uniqueW: 0 }
    }

    const eTarget = (totalQuestions * e) / sum
    const mTarget = (totalQuestions * m) / sum
    const hTarget = (totalQuestions * h) / sum
    const uTarget = (totalQuestions * u) / sum

    const arr = [
      { name: 'easy', val: Math.floor(eTarget), rem: eTarget - Math.floor(eTarget) },
      { name: 'medium', val: Math.floor(mTarget), rem: mTarget - Math.floor(mTarget) },
      { name: 'hard', val: Math.floor(hTarget), rem: hTarget - Math.floor(hTarget) },
      { name: 'unique', val: Math.floor(uTarget), rem: uTarget - Math.floor(uTarget) },
    ]

    const currentSum = arr.reduce((acc, curr) => acc + curr.val, 0)
    const remainderToDistribute = totalQuestions - currentSum

    // Sort by largest remainder first
    arr.sort((a, b) => b.rem - a.rem)

    for (let i = 0; i < remainderToDistribute; i++) {
      arr[i % 4].val += 1
    }

    const dist: any = {}
    arr.forEach(item => {
      dist[item.name] = item.val
    })

    return {
      easy: dist.easy,
      medium: dist.medium,
      hard: dist.hard,
      unique: dist.unique,
      easyW: (e / sum) * 100,
      mediumW: (m / sum) * 100,
      hardW: (h / sum) * 100,
      uniqueW: (u / sum) * 100
    }
  }, [totalQuestions, easyPct, mediumPct, hardPct, uniquePct])

  const handleGenerate = async () => {
    if (!name.trim()) {
      setError("Test name is required")
      return
    }
    if (totalQuestions <= 0) {
      setError("Total questions must be greater than 0")
      return
    }

    const sum = (parseInt(easyPct)||0) + (parseInt(mediumPct)||0) + (parseInt(hardPct)||0) + (parseInt(uniquePct)||0)
    if (sum === 0) {
      setError("At least one difficulty must have a percentage > 0")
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
          easyCount: computedDistribution.easy,
          mediumCount: computedDistribution.medium,
          hardCount: computedDistribution.hard,
          uniqueCount: computedDistribution.unique,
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
          <CardDescription>Configure your practice session dynamically.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Test Name</Label>
              <Input value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Total Questions</Label>
              <Input type="number" min={1} max={100} value={totalQuestions} onChange={e => setTotalQuestions(parseInt(e.target.value) || 0)} />
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t">
            <h3 className="font-medium text-sm">Difficulty Distribution (%)</h3>
            <p className="text-xs text-muted-foreground -mt-2 mb-4">Values are automatically normalized if they don't exactly sum to 100%.</p>
            
            <div className="flex gap-3">
              <div className="space-y-1.5 flex-1">
                <Label className="text-xs text-green-500">Easy</Label>
                <div className="relative">
                  <Input type="number" min={0} value={easyPct} onChange={e => setEasyPct(e.target.value)} className="pr-6" />
                  <span className="absolute right-2.5 top-2.5 text-xs text-muted-foreground">%</span>
                </div>
              </div>
              <div className="space-y-1.5 flex-1">
                <Label className="text-xs text-yellow-500">Medium</Label>
                <div className="relative">
                  <Input type="number" min={0} value={mediumPct} onChange={e => setMediumPct(e.target.value)} className="pr-6" />
                  <span className="absolute right-2.5 top-2.5 text-xs text-muted-foreground">%</span>
                </div>
              </div>
              <div className="space-y-1.5 flex-1">
                <Label className="text-xs text-red-500">Hard</Label>
                <div className="relative">
                  <Input type="number" min={0} value={hardPct} onChange={e => setHardPct(e.target.value)} className="pr-6" />
                  <span className="absolute right-2.5 top-2.5 text-xs text-muted-foreground">%</span>
                </div>
              </div>
              <div className="space-y-1.5 flex-1">
                <Label className="text-xs text-purple-500">Unique</Label>
                <div className="relative">
                  <Input type="number" min={0} value={uniquePct} onChange={e => setUniquePct(e.target.value)} className="pr-6" />
                  <span className="absolute right-2.5 top-2.5 text-xs text-muted-foreground">%</span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <div className="h-4 w-full rounded-full flex overflow-hidden bg-muted">
                <div style={{ width: `${computedDistribution.easyW}%` }} className="bg-green-500 h-full transition-all" />
                <div style={{ width: `${computedDistribution.mediumW}%` }} className="bg-yellow-500 h-full transition-all" />
                <div style={{ width: `${computedDistribution.hardW}%` }} className="bg-red-500 h-full transition-all" />
                <div style={{ width: `${computedDistribution.uniqueW}%` }} className="bg-purple-500 h-full transition-all" />
              </div>
              <div className="flex justify-center gap-4 mt-3 text-sm font-medium flex-wrap">
                <span className="text-green-500">{computedDistribution.easy} Easy</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-yellow-500">{computedDistribution.medium} Medium</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-red-500">{computedDistribution.hard} Hard</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-purple-500">{computedDistribution.unique} Unique</span>
              </div>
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
