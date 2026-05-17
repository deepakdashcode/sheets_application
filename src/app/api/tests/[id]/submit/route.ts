import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const testId = id
    const { testQuestionId, resultStatus } = await req.json()

    // Ensure the test belongs to the user
    const test = await prisma.test.findUnique({
      where: { id: testId, userId: session.user.id }
    })

    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 })
    }

    const updated = await prisma.testQuestion.update({
      where: { id: testQuestionId },
      data: { resultStatus }
    })

    return NextResponse.json({ updated })
  } catch (error: any) {
    console.error("Test submit error:", error)
    return NextResponse.json({ error: "Failed to update test question" }, { status: 500 })
  }
}
