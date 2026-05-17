"use client"

import * as React from "react"
import { useState } from "react"
import Papa from "papaparse"
import { Upload, FileType, AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

const MAX_FILE_SIZE = 1024 * 1024 // 1MB
const MAX_ROWS = 500

export function UploadSheet() {
  const [file, setFile] = useState<File | null>(null)
  const [sheetName, setSheetName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      if (selectedFile.size > MAX_FILE_SIZE) {
        setError("File size exceeds 1MB limit.")
        setFile(null)
        return
      }
      setFile(selectedFile)
      setError(null)
      // Auto-fill sheet name if empty
      if (!sheetName) {
        setSheetName(selectedFile.name.replace(".csv", ""))
      }
    }
  }

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a CSV file to upload.")
      return
    }
    if (!sheetName.trim()) {
      setError("Please provide a name for the sheet.")
      return
    }

    setLoading(true)
    setError(null)

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        if (results.errors.length > 0) {
          setError("Failed to parse CSV file. Please check the format.")
          setLoading(false)
          return
        }

        const data = results.data as any[]
        if (data.length > MAX_ROWS) {
          setError(`Sheet exceeds maximum limit of ${MAX_ROWS} rows. (Found ${data.length} rows)`)
          setLoading(false)
          return
        }

        // Validate format: needs question_name and question_link OR at least 2 cols
        const questions = data.map((row: any) => {
          // If explicit headers exist
          if (row.question_name && row.question_link) {
            return { name: row.question_name, link: row.question_link }
          }
          // Fallback to first two keys
          const keys = Object.keys(row)
          if (keys.length >= 2) {
            return { name: row[keys[0]], link: row[keys[1]] }
          }
          return null
        }).filter(Boolean)

        if (questions.length === 0) {
          setError("No valid questions found. Ensure your CSV has 'question_name' and 'question_link' columns.")
          setLoading(false)
          return
        }

        try {
          const res = await fetch("/api/sheets/upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: sheetName, questions }),
          })

          if (!res.ok) {
            const errorData = await res.json()
            throw new Error(errorData.error || "Failed to upload sheet")
          }

          const { sheetId } = await res.json()
          router.push(`/sheets/${sheetId}`)
        } catch (err: any) {
          setError(err.message || "An error occurred during upload.")
        } finally {
          setLoading(false)
        }
      },
      error: (err) => {
        setError(`CSV Parse Error: ${err.message}`)
        setLoading(false)
      }
    })
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Upload New Sheet</CardTitle>
        <CardDescription>Upload a CSV file containing your coding questions.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          <Label htmlFor="sheetName">Sheet Name</Label>
          <Input
            id="sheetName"
            placeholder="e.g. Blind 75"
            value={sheetName}
            onChange={(e) => setSheetName(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="csvFile">CSV File (Max 1MB, 500 rows)</Label>
          <div className="flex items-center gap-4">
            <label className={`${buttonVariants({ variant: "outline" })} w-full relative overflow-hidden outline-dashed cursor-pointer flex items-center gap-2 whitespace-nowrap`}>
              <FileType className="h-4 w-4" />
              {file ? file.name : "Select CSV File"}
              <input
                id="csvFile"
                type="file"
                accept=".csv"
                className="absolute inset-0 opacity-0 cursor-pointer"
                onChange={handleFileChange}
              />
            </label>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full" onClick={handleUpload} disabled={loading || !file}>
          {loading ? (
            "Uploading..."
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" /> Upload Sheet
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}
