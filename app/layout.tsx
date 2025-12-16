import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Lyzr Credit Calculator',
  description: 'Calculate your AI application costs with the Lyzr Credit Calculator',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
