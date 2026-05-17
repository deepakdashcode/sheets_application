import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, easyCount = 0, mediumCount = 0, hardCount = 0, uniqueCount = 0, includeTags = [], excludeTags = [] } = await req.json()

    if (!name) {
      return NextResponse.json({ error: "Test name is required" }, { status: 400 })
    }

    const totalRequested = easyCount + mediumCount + hardCount + uniqueCount
    if (totalRequested === 0) {
      return NextResponse.json({ error: "Must request at least one question" }, { status: 400 })
    }

    // Fetch all user questions with metadata and tags
    const allQuestions = await prisma.question.findMany({
      where: { sheet: { userId: session.user.id } },
      include: {
        metadata: { where: { userId: session.user.id } },
        tags: { include: { tag: true } }
      }
    })

    // Filter by tags
    const filteredQuestions = allQuestions.filter(q => {
      const qTags = q.tags.map(t => t.tag.name)
      
      // Exclude tags
      if (excludeTags.length > 0 && excludeTags.some((t: string) => qTags.includes(t))) {
        return false
      }
      
      // Include tags (must have at least one of the included tags if specified)
      if (includeTags.length > 0 && !includeTags.some((t: string) => qTags.includes(t))) {
        return false
      }
      
      return true
    })

    // Group by difficulty (defaulting to Medium if unassigned for fairness, or we can just skip them. Let's assume unassigned = Medium)
    const easy = []
    const medium = []
    const hard = []
    const unique = []

    for (const q of filteredQuestions) {
      const diff = q.metadata[0]?.difficulty || "Medium"
      if (diff === "Easy") easy.push(q)
      else if (diff === "Hard") hard.push(q)
      else if (diff === "Unique") unique.push(q)
      else medium.push(q)
    }

    // Shuffle helper
    const shuffle = (array: any[]) => array.sort(() => 0.5 - Math.random())

    const selectedEasy = shuffle(easy).slice(0, easyCount)
    const selectedMedium = shuffle(medium).slice(0, mediumCount)
    const selectedHard = shuffle(hard).slice(0, hardCount)
    const selectedUnique = shuffle(unique).slice(0, uniqueCount)

    const finalSelection = [...selectedEasy, ...selectedMedium, ...selectedHard, ...selectedUnique]

    if (finalSelection.length === 0) {
      return NextResponse.json({ error: "No questions matched your criteria" }, { status: 400 })
    }

    // Create Test
    const newTest = await prisma.test.create({
      data: {
        name,
        userId: session.user.id,
        questions: {
          create: finalSelection.map(q => ({
            questionId: q.id,
            resultStatus: null // Not started yet
          }))
        }
      }
    })

    return NextResponse.json({ testId: newTest.id, count: finalSelection.length }, { status: 201 })
  } catch (error: any) {
    console.error("Test generation error:", error)
    return NextResponse.json({ error: "Failed to generate test" }, { status: 500 })
  }
}
