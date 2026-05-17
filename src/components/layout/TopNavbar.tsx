import { ThemeToggle } from "@/components/ThemeToggle"
import { auth } from "@/lib/auth"
import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export async function TopNavbar() {
  const session = await auth()

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6 justify-between">
      <div className="flex flex-1 items-center gap-4 md:hidden">
        <Link href="/" className="font-semibold">DevPrep</Link>
      </div>
      <div className="flex-1 hidden md:flex"></div>
      <div className="flex items-center gap-4">
        <ThemeToggle />
        {session?.user ? (
          <Link href="/profile">
            <Avatar className="h-8 w-8 cursor-pointer">
              <AvatarImage src={session.user.image || ""} alt={session.user.name || "User"} />
              <AvatarFallback>{session.user.name?.[0]?.toUpperCase() || "U"}</AvatarFallback>
            </Avatar>
          </Link>
        ) : (
          <Link href="/api/auth/signin" className={buttonVariants({ variant: "default" })}>
            Sign In
          </Link>
        )}
      </div>
    </header>
  )
}
