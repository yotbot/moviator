import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-zinc-900 dark:text-zinc-50 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
            <span className="text-2xl">🎬</span>
            <span>Moviator</span>
          </Link>

          <nav className="flex items-center gap-4">
            <Link
              href="/preferences"
              className="px-4 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
            >
              Find Matches
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
