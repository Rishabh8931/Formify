import React from "react";

function Loading() {
  return (
    <div className="relative flex min-h-[calc(100dvh-4rem)] w-full items-center justify-center overflow-hidden bg-background px-4 py-10 sm:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl"
      />
      <div
        aria-label="Loading form"
        role="status"
        className="relative w-full max-w-3xl animate-pulse"
      >
        <span className="sr-only">Loading form...</span>
        <div className="mx-auto mb-8 max-w-2xl space-y-4 text-center">
          <div className="mx-auto h-7 w-36 rounded-full bg-emerald-700/10 dark:bg-emerald-300/10" />
          <div className="mx-auto h-10 w-64 max-w-full rounded-xl bg-muted" />
          <div className="mx-auto h-4 w-80 max-w-full rounded-lg bg-muted/80" />
        </div>
        <div className="overflow-hidden rounded-[1.75rem] border border-border/70 bg-card/95 p-5 shadow-2xl shadow-emerald-950/10 sm:space-y-5 sm:p-8">
          <div className="mb-5 h-1.5 rounded-full bg-gradient-to-r from-emerald-700/50 via-emerald-500/50 to-lime-400/50" />
          <div className="space-y-5">
            <div className="h-28 rounded-2xl border border-border/60 bg-background/70" />
            <div className="h-28 rounded-2xl border border-border/60 bg-background/70" />
            <div className="h-12 rounded-xl bg-emerald-700/20 dark:bg-emerald-300/20" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Loading;
