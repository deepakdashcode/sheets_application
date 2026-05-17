import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { UploadSheet } from "@/components/sheets/UploadSheet"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { formatDistanceToNow } from "date-fns"

export default async function MySheetsPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect("/api/auth/signin")
  }

  const sheets = await prisma.sheet.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { questions: true }
      }
    }
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">My Sheets</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <UploadSheet />

        {sheets.map((sheet) => (
          <Link key={sheet.id} href={`/sheets/${sheet.id}`}>
            <Card className="hover:border-primary transition-colors cursor-pointer h-full">
              <CardHeader>
                <CardTitle>{sheet.name}</CardTitle>
                <CardDescription>
                  Uploaded {formatDistanceToNow(sheet.createdAt, { addSuffix: true })}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{sheet._count.questions}</div>
                <div className="text-sm text-muted-foreground">Total Questions</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
