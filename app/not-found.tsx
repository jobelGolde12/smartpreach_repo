import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="h-screen flex items-center justify-center bg-[#f8fafc] dark:bg-[#0a0a0f] p-6">
      <div className="text-center">
        <p className="text-sm font-semibold tracking-widest uppercase text-slate-500">404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400">The page you’re looking for doesn’t exist.</p>
        <Link href="/" className="mt-6 inline-flex h-9 items-center px-4 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium">
          Go home
        </Link>
      </div>
    </div>
  );
}
