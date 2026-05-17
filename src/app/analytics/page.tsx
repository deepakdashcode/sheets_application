import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export default async function AnalyticsPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect("/api/auth/signin")
  }

  // Fetch test results
  const tests = await prisma.test.findMany({
    where: { userId: session.user.id },
    include: {
      questions: true
    },
    orderBy: { createdAt: 'desc' }
  })

  // Calculate stats
  let totalTestQuestions = 0
  let doneCount = 0
  let failedCount = 0
  let partialCount = 0

  tests.forEach(t => {
    t.questions.forEach(q => {
      totalTestQuestions++
      if (q.resultStatus === "Done") doneCount++
      else if (q.resultStatus === "Failed") failedCount++
      else if (q.resultStatus === "Partially Done") partialCount++
    })
  })

  const donePercent = totalTestQuestions > 0 ? Math.round((doneCount / totalTestQuestions) * 100) : 0
  const failedPercent = totalTestQuestions > 0 ? Math.round((failedCount / totalTestQuestions) * 100) : 0
  
  // Calculate sheet progress
  const sheets = await prisma.sheet.findMany({
    where: { userId: session.user.id },
    include: {
      questions: {
        include: { metadata: { where: { userId: session.user.id } } }
      }
    }
  })

  let totalSheetQuestions = 0
  let completedSheetQuestions = 0

  sheets.forEach(s => {
    s.questions.forEach(q => {
      totalSheetQuestions++
      if (q.metadata[0]?.status === "Completed") {
        completedSheetQuestions++
      }
    })
  })

  const sheetPercent = totalSheetQuestions > 0 ? Math.round((completedSheetQuestions / totalSheetQuestions) * 100) : 0

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Overall Progress</CardTitle>
            <CardDescription>Based on your uploaded sheets</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-3xl font-bold">{completedSheetQuestions} / {totalSheetQuestions}</div>
            <Progress value={sheetPercent} className="h-2" />
            <div className="text-xs text-muted-foreground">{sheetPercent}% Completed</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tests Taken</CardTitle>
            <CardDescription>Number of practice tests generated</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-bold">{tests.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Test Performance</CardTitle>
            <CardDescription>Accuracy across all tests</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Done</span>
                <span className="font-bold text-green-500">{donePercent}%</span>
              </div>
              <Progress value={donePercent} className="h-2 [&>div]:bg-green-500" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Failed</span>
                <span className="font-bold text-red-500">{failedPercent}%</span>
              </div>
              <Progress value={failedPercent} className="h-2 [&>div]:bg-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4 mt-8">
        <h2 className="text-2xl font-semibold">Recent Tests</h2>
        <div className="space-y-4">
          {tests.length === 0 ? (
            <p className="text-muted-foreground">No tests taken yet.</p>
          ) : (
            tests.slice(0, 5).map(test => {
              const qCount = test.questions.length
              const dCount = test.questions.filter(q => q.resultStatus === "Done").length
              return (
                <Link key={test.id} href={`/tests/${test.id}/results`} className="block">
                  <Card className="bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer">
                    <CardHeader className="py-4">
                      <CardTitle className="text-lg flex justify-between">
                        <span>{test.name}</span>
                        <span className="text-sm font-normal text-muted-foreground">
                          Score: {dCount}/{qCount}
                        </span>
                      </CardTitle>
                    </CardHeader>
                  </Card>
                </Link>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
