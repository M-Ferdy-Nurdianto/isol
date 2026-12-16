export default function HomeSkeleton() {
  return (
    <div
      className="ks-zine min-h-[100svh] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
      role="status"
      aria-live="polite"
      aria-label="Memuat halaman utama"
    >
      <section className="relative overflow-hidden py-8 sm:py-12 lg:py-16">
        <div className="ks-shell">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-5 lg:col-span-5">
              <div className="h-3.5 w-32 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
              <div className="space-y-2.5">
                <div className="h-14 w-48 rounded-[4px] bg-[var(--bg-surface)] motion-safe:animate-pulse sm:h-16 sm:w-56" />
                <div className="h-14 w-56 rounded-[4px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse sm:h-16 sm:w-64" />
              </div>
              <div className="space-y-2 pt-1">
                <div className="h-4 w-full max-w-md rounded-[2px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
                <div className="h-4 w-4/5 max-w-sm rounded-[2px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <div className="h-11 w-36 rounded-[4px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                <div className="h-11 w-32 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
              </div>
              <div className="rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-2">
                    <div className="h-3 w-24 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                    <div className="h-5 w-44 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                  </div>
                  <div className="h-8 w-20 rounded-[4px] bg-[var(--bg-canvas)] motion-safe:animate-pulse" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)]">
                <div className="aspect-[16/10] w-full bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-3">
                  <div className="h-3.5 w-28 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                  <div className="h-3.5 w-24 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--border-section)] bg-[var(--bg-contrast-band)] py-12 text-[var(--text-on-dark)] lg:py-16">
        <div className="ks-shell">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-6">
              <div className="h-3.5 w-32 rounded-[2px] bg-[#F4EFE6]/15 motion-safe:animate-pulse" />
              <div className="h-10 w-72 max-w-full rounded-[4px] bg-[#F4EFE6]/10 motion-safe:animate-pulse" />
              <div className="h-4 w-56 rounded-[2px] bg-[#F4EFE6]/10 motion-safe:animate-pulse" />
            </div>
            <div className="grid grid-cols-4 gap-2.5 lg:col-span-6">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-20 rounded-[4px] border border-[#F4EFE6]/15 bg-[#F4EFE6]/5 motion-safe:animate-pulse"
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
