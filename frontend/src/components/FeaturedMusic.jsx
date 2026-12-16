import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import { platformLabel, youtubeEmbed, youtubeThumb } from './home-v2/homeUtils'
import { MusicVinylBackdrop } from './home/SectionBackdrops'

const FeaturedMusic = ({ music: propMusic, labels = {} }) => {
  const [tracks, setTracks] = useState(() => (Array.isArray(propMusic) ? propMusic : []))
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (Array.isArray(propMusic)) {
      setTracks(propMusic)
      return undefined
    }
    let mounted = true
    api.get('/music').then((res) => {
      if (!mounted) return
      const items = (res.data?.data || []).filter((item) => item && item.link)
      setTracks(items)
    }).catch(() => {})
    return () => {
      mounted = false
    }
  }, [propMusic])

  const video = tracks.find((item) => String(item.platform).toLowerCase() === 'youtube') || null
  const embedAuto = youtubeEmbed(video?.link, true)
  const poster = video?.thumbnail_url || youtubeThumb(video?.link)
  const allSleeves = tracks.filter((item) => item.id !== video?.id)
  const sleeves = allSleeves.slice(0, 6)
  const ctaText = tracks.length > 4 ? `Lihat Semua Music (${tracks.length})` : 'Explore All Music'
  const rawMusicTitle = String(labels?.music_title || '').trim()
  const sectionTitle = !rawMusicTitle || /^musik\s*&\s*rilisan$/i.test(rawMusicTitle) ? 'Music' : rawMusicTitle
  const sectionCta = 'Semua Lagu'

  return (
    <section
      id="musik"
      className="relative overflow-hidden border-t border-[var(--border-section)] bg-[var(--bg-surface)] py-16 lg:py-24"
      aria-label="Musik Kohi Sekai"
    >
      <MusicVinylBackdrop />

      <div className="ks-shell relative z-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-section)] pb-5">
          <h2 className="ks-zine-title">{sectionTitle}</h2>
          <Link to="/music" className="ks-zine-link">
            {sectionCta} →
          </Link>
        </div>

        {tracks.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">Daftar lagu belum tersedia di CMS.</p>
        ) : (
          <div className={`grid items-stretch gap-6 lg:gap-8 ${video && sleeves.length > 0 ? 'lg:grid-cols-12' : ''}`}>
            {video ? (
              <div className={`flex flex-col overflow-hidden rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-canvas)] ${sleeves.length > 0 ? 'lg:col-span-7' : ''}`}>
                <div className="relative aspect-video overflow-hidden bg-[#1A1512]">
                  {playing && embedAuto ? (
                    <iframe
                      src={embedAuto}
                      title={video.title}
                      width="1280"
                      height="720"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="h-full w-full"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPlaying(true)}
                      className="group relative block h-full w-full text-left"
                      aria-label={`Putar video ${video.title}`}
                    >
                      {poster ? (
                        <img
                          src={poster}
                          alt={video.title}
                          width="1280"
                          height="720"
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                      ) : null}
                      <div className="absolute inset-0 bg-[#1A1512]/40" aria-hidden="true" />
                      <span className="absolute bottom-4 left-4 z-10 inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[var(--accent-action)] px-4 text-xs font-bold uppercase tracking-[0.08em] text-[var(--on-primary)]">
                        ▶ Play Video
                      </span>
                    </button>
                  )}
                </div>

                <div className="flex flex-1 flex-wrap items-center justify-between gap-4 px-5 py-3">
                  <h3 className="ks-zine-display text-2xl leading-tight text-[var(--text-primary)] sm:text-3xl">
                    {video.title}
                  </h3>
                  <a
                    href={video.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center text-xs font-bold uppercase tracking-[0.08em] text-[var(--accent-text)] hover:underline"
                  >
                    YouTube ↗
                  </a>
                </div>
              </div>
            ) : null}

            {sleeves.length > 0 ? (
              <div className={`flex flex-col justify-between gap-3 ${video ? 'lg:col-span-5' : ''}`}>
                <div className="flex flex-col gap-2">
                  {sleeves.map((item, idx) => (
                    <a
                      key={item.id || item.link}
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${idx >= 4 ? 'hidden lg:flex' : 'flex'} group items-center gap-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3.5 py-2.5 transition-colors hover:border-[var(--accent-action)] hover:bg-[var(--bg-surface-alt)]`}
                      aria-label={`Dengarkan ${item.title} di ${platformLabel(item.platform)}`}
                    >
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-[4px] bg-[var(--bg-surface-alt)]">
                        {item.thumbnail_url ? (
                          <img
                            src={item.thumbnail_url}
                            alt={`Cover ${item.title}`}
                            width="160"
                            height="160"
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.05]"
                          />
                        ) : (
                          <div className="ks-zine-display flex h-full w-full items-center justify-center text-base text-[var(--text-muted)]">
                            {item.title?.slice(0, 2) || 'KS'}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                          {platformLabel(item.platform)}
                        </span>
                        <span className="mt-0.5 block truncate text-sm font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-text)]">
                          {item.title}
                        </span>
                      </div>

                      <span className="shrink-0 text-sm font-bold text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent-text)]" aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  ))}
                </div>

                <Link
                  to="/music"
                  className="ks-zine-btn w-full justify-between border border-[var(--border-card)] bg-[var(--bg-contrast-band)] px-5 font-mono text-xs uppercase tracking-[0.1em] text-[var(--text-on-dark)] transition-colors hover:border-[var(--accent-action)] hover:bg-[var(--accent-action)] hover:text-[var(--on-primary)]"
                >
                  <span>{ctaText}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  )
}

export default FeaturedMusic
