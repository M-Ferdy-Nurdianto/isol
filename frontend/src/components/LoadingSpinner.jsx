const LoadingSpinner = () => {
  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-opacity duration-150"
      role="status"
      aria-live="polite"
      aria-label="Memuat halaman"
    >
      <div className="flex flex-col items-center gap-3.5">
        <div className="h-9 w-9 rounded-full border-2 border-[var(--border-card)] border-t-[var(--accent-action)] motion-safe:animate-spin" />
        <p className="ks-mono-label text-[var(--text-muted)]">Memuat halaman...</p>
      </div>
    </div>
  )
}

export default LoadingSpinner
