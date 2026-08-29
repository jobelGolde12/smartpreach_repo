'use client';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="h-screen flex items-center justify-center bg-[#f8fafc] dark:bg-[#0a0a0f] p-6" role="alert">
      <div className="max-w-md w-full text-center bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-8">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Something went wrong</h2>
        <p className="text-sm text-slate-600 dark:text-zinc-400 mb-6">
          {error.message || 'An unexpected error occurred. Please try again.'}
        </p>
        <button
          onClick={reset}
          className="h-9 px-4 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
