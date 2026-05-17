import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, questions } = await req.json()

    if (!name || !questions || !Array.isArray(questions)) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
    }

    if (questions.length > 500) {
      return NextResponse.json({ error: "Exceeded 500 rows limit" }, { status: 400 })
    }

    // Use a transaction to create the sheet and its questions
    const newSheet = await prisma.$transaction(async (tx) => {
      const sheet = await tx.sheet.create({
        data: {
          name,
          userId: session.user.id!,
        },
      })

      // Insert all questions
      await tx.question.createMany({
        data: questions.map((q: any) => ({
          sheetId: sheet.id,
          name: q.name,
          link: String(q.link), // ensure it's a string
        })),
      })

      return sheet
    })

    return NextResponse.json({ sheetId: newSheet.id }, { status: 201 })
  } catch (error: any) {
    console.error("Sheet upload error:", error)
    return NextResponse.json({ error: "Failed to create sheet" }, { status: 500 })
  }
}
