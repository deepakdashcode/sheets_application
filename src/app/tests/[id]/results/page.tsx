import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, XCircle, HelpCircle } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default async function TestResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  const session = await auth()
  if (!session?.user?.id) {
    redirect("/api/auth/signin")
  }

  const test = await prisma.test.findUnique({
    where: { id: id, userId: session.user.id },
    include: {
      questions: {
        include: {
          question: {
            include: {
              metadata: { where: { userId: session.user.id } },
              tags: { include: { tag: true } }
            }
          }
        }
      }
    }
  })

  if (!test) {
    notFound()
  }

  const total = test.questions.length
  const done = test.questions.filter(q => q.resultStatus === "Done").length
  const failed = test.questions.filter(q => q.resultStatus === "Failed").length
  const partial = test.questions.filter(q => q.resultStatus === "Partially Done").length
  const pending = total - done - failed - partial

  const accuracy = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/analytics" className={buttonVariants({ variant: "ghost", size: "icon" })}>
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{test.name} Results</h1>
          <p className="text-muted-foreground">Completed on {new Date(test.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Accuracy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{accuracy}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Correct</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            <div className="text-3xl font-bold">{done}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Failed</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <XCircle className="h-5 w-5 text-red-500" />
            <div className="text-3xl font-bold">{failed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Partial / Skipped</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-yellow-500" />
            <div className="text-3xl font-bold">{partial + pending}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Question Breakdown</CardTitle>
          <CardDescription>Review the questions you took in this test.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[150px]">Result</TableHead>
                <TableHead>Question</TableHead>
                <TableHead>Difficulty</TableHead>
                <TableHead>Tags</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {test.questions.map(tq => {
                const q = tq.question
                const diff = q.metadata[0]?.difficulty || "Medium"
                
                let resultColor = "text-muted-foreground"
                if (tq.resultStatus === "Done") resultColor = "text-green-500 font-medium"
                if (tq.resultStatus === "Failed") resultColor = "text-red-500 font-medium"
                if (tq.resultStatus === "Partially Done") resultColor = "text-yellow-500 font-medium"

                return (
                  <TableRow key={tq.id}>
                    <TableCell className={resultColor}>{tq.resultStatus || "Skipped"}</TableCell>
                    <TableCell className="font-medium">
                      <a href={q.link} target="_blank" rel="noreferrer" className="hover:underline text-primary">
                        {q.name}
                      </a>
                    </TableCell>
                    <TableCell><Badge variant="outline">{diff}</Badge></TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {q.tags.map(qt => (
                          <Badge key={qt.tag.id} variant="secondary" className="text-[10px]">
                            {qt.tag.name}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
