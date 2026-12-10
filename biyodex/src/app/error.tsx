"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="module-page">
    <section className="empty-panel production-error-panel" role="alert">
      <div className="eyebrow">MODULE TEMPORARILY UNAVAILABLE</div>
      <h1>We couldn’t load this research page.</h1>
      <p>The service may be reconnecting to its data source. Try again in a moment.</p>
      <button className="regional-clear" type="button" onClick={() => reset()}>TRY AGAIN</button>
    </section>
  </main>;
}
