import React from "react"
import type { Metadata } from "next"
import "./styles.css"

const defaultTitle = "Nsuk HostelHub"
const title = defaultTitle
const description = "NSUK HostelHub student complaints and hostel management portal."

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title,
  description,
  robots: { index: false, follow: false },
  icons: { icon: "/nsu-logo.png" },
  openGraph: {
    title,
    description,
    images: undefined,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-zinc-950 antialiased">
        <div id="root" tabIndex={-1}>
          {children}
        </div>
      </body>
    </html>
  )
}
