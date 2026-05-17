import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { auth } from "@/lib/auth"

export default async function Home() {
  const session = await auth()

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-8">
      <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
        Master Coding Interviews with <span className="text-primary">DevPrep</span>
      </h1>
      <p className="text-xl text-muted-foreground max-w-[600px]">
        Upload problem sheets, track your progress, take custom tests, and organize your algorithm notes in one place.
      </p>
      <div className="flex gap-4">
        {session ? (
          <Link href="/sheets" className={buttonVariants({ size: "lg" })}>
            Go to Dashboard
          </Link>
        ) : (
          <Link href="/api/auth/signin" className={buttonVariants({ size: "lg" })}>
            Get Started
          </Link>
        )}
      </div>
    </div>
  )
}
