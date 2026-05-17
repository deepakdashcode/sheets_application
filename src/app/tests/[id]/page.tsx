import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import { TestInterface } from "@/components/tests/TestInterface"

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{test.name}</h1>
          <p className="text-muted-foreground">{test.questions.length} questions</p>
        </div>
      </div>

      <div className="bg-card border rounded-lg overflow-hidden">
        <TestInterface testId={test.id} initialQuestions={test.questions} />
      </div>
    </div>
  )
}
