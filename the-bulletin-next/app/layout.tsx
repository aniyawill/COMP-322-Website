import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'The Bulletin',
  description: 'Your neighborhood civic engagement board',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-stone-50 min-h-screen">

        <header className="bg-white border-b-2 border-double border-stone-300 text-center py-8 px-6">
          <p className="text-xs uppercase tracking-widest text-stone-400 mb-1">Five Points District</p>
          <h1 className="font-serif text-5xl font-bold text-stone-900 mb-2">The Bulletin</h1>
          <p className="text-sm text-stone-400">Your neighborhood's shared voice</p>
        </header>

        <nav className="bg-white border-b border-stone-200 px-6 flex gap-1">
          <a href="/" className="py-3 px-4 text-sm font-medium text-stone-500 border-b-2 border-transparent hover:text-stone-900 transition-colors">
            Issues
          </a>
          <a href="/events" className="py-3 px-4 text-sm font-medium text-stone-500 border-b-2 border-transparent hover:text-stone-900 transition-colors">
            Events
          </a>
        </nav>

        <main className="max-w-2xl mx-auto px-4 py-6">
          {children}
        </main>

      </body>
    </html>
  )
}