"use client";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <div className="rounded-2xl border border-rose-100 bg-rose-50 p-6 text-rose-800">
        <h1 className="text-lg font-semibold">Unable to load worklogs</h1>
        <p className="mt-2 text-sm">{error.message || "An unexpected error occurred."}</p>
        <button type="button" onClick={reset} className="mt-4 rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-800">
          Try again
        </button>
      </div>
    </main>
  );
}
