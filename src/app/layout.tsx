import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Bernalitos',
  description: 'NBA Stats API — Neo4j',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily:
            'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
          background: '#ffffff',
          color: '#111111',
          minHeight: '100vh',
        }}
      >
        {children}
      </body>
    </html>
  )
}
