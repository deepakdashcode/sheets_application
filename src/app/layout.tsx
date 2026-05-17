import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Sidebar } from "@/components/layout/Sidebar"
import { TopNavbar } from "@/components/layout/TopNavbar"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "DevPrep - Developer Problem Tracking",
  description: "Track coding problems, take custom tests, and improve your skills.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} dark:bg-background`} suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <div className="flex min-h-screen w-full flex-col md:flex-row">
            <Sidebar />
            <div className="flex flex-col flex-1 sm:gap-4 sm:py-4">
              <TopNavbar />
              <main className="flex-1 p-4 sm:px-6 sm:py-0">
                {children}
              </main>
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
