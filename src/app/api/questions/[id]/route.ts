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

    const questionId = id
    const data = await req.json()
    const { status, difficulty, notesMd, tags } = data

    // Upsert UserQuestionMetadata
    const metadata = await prisma.userQuestionMetadata.upsert({
      where: {
        userId_questionId: {
          userId: session.user.id,
          questionId: questionId,
        }
      },
      update: {
        ...(status !== undefined && { status }),
        ...(difficulty !== undefined && { difficulty }),
        ...(notesMd !== undefined && { notesMd }),
      },
      create: {
        userId: session.user.id,
        questionId: questionId,
        status: status || "Later",
        difficulty: difficulty || null,
        notesMd: notesMd || null,
      }
    })

    // Handle tags update if provided
    if (tags !== undefined && Array.isArray(tags)) {
      // Find or create tags
      const tagRecords = []
      for (const tagName of tags) {
        const trimmed = tagName.trim()
        if (!trimmed) continue
        
        let tag = await prisma.tag.findUnique({
          where: { userId_name: { userId: session.user.id, name: trimmed } }
        })
        if (!tag) {
          tag = await prisma.tag.create({
            data: { userId: session.user.id, name: trimmed }
          })
        }
        tagRecords.push(tag)
      }

      // Sync tags (delete all for this question, then insert the new ones)
      await prisma.questionTag.deleteMany({
        where: { questionId }
      })

      if (tagRecords.length > 0) {
        await prisma.questionTag.createMany({
          data: tagRecords.map(t => ({
            questionId,
            tagId: t.id
          }))
        })
      }
    }

    return NextResponse.json({ metadata })
  } catch (error: any) {
    console.error("Update question metadata error:", error)
    return NextResponse.json({ error: "Failed to update question" }, { status: 500 })
  }
}
