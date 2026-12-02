import React from 'react'
import { UserButton } from '@clerk/nextjs'
import ThemeSwitcher from '@/components/ThemeSwitcher'
import Logo from  "@/components/Logo"

function Layout({children}: {children: React.ReactNode}) {
  return (
    <div className="flex min-h-screen min-w-full flex-col bg-background">
      <nav className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/70 bg-background/85 px-5 py-3 shadow-sm shadow-foreground/[0.03] backdrop-blur-xl sm:px-8">
        <Logo />
        <div className="flex items-center gap-3">
          <ThemeSwitcher />
          <UserButton />
        </div>
      </nav>
      <main className="flex w-full flex-grow">{children}</main>
    </div>
  )
}
 
export default Layout