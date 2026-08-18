"use client";

export default function ErrorPage({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-lg border border-red-400/20 bg-red-400/10 p-6">
      <h1 className="text-lg font-semibold text-red-100">Something went wrong</h1>
      <p className="mt-2 max-w-2xl text-sm text-red-100/80">
        The app could not complete that request. Check your Supabase configuration and try again.
      </p>
      <p className="mt-3 font-mono text-xs text-red-100/60">{error.digest ?? error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-md bg-red-100 px-3 py-2 text-sm font-semibold text-red-950"
      >
        Try again
      </button>
    </div>
  );
}
