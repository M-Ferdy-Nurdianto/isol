import { Link } from 'react-router-dom'
import { platformLabel, youtubeEmbed } from '../../../components/home-v2/homeUtils'

export default function MobileMusic({ music = [] }) {
  const feature = music.find((item) => String(item.platform).toLowerCase() !== 'youtube') || music[0]
  const video = music.find((item) => String(item.platform).toLowerCase() === 'youtube')
  const embed = youtubeEmbed(video?.link)
  const rail = music.filter((item) => item.id !== feature?.id)

  return (
    <section id="musik" className="bg-[var(--bg-canvas)] px-5 py-16">
      <div className="flex items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <h2 className="ks-title">Musik</h2>
        <Link to="/music" className="inline-flex min-h-[44px] items-center text-sm font-bold text-[var(--text-secondary)]">
          Semua lagu
        </Link>
      </div>

      {music.length === 0 ? (
        <p className="mt-6 text-base text-[var(--text-secondary)]">Daftar lagu belum tersedia di CMS.</p>
      ) : null}

      {feature ? (
        <div className="mt-6">
          <a
            href={feature.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
            aria-label={`Dengarkan ${feature.title} di ${platformLabel(feature.platform)}`}
          >
            {feature.thumbnail_url ? (
              <img
                src={feature.thumbnail_url}
                alt={`Cover ${feature.title}`}
                width="800"
                height="800"
                loading="lazy"
                className="aspect-square w-full rounded-[28px] object-cover"
              />
            ) : null}
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-primary)]">Single</p>
            <p className="mt-1 font-display text-3xl font-black leading-[0.98] tracking-[-0.03em] text-[var(--text-primary)]">
              {feature.title}
            </p>
            <p className="mt-2 text-sm font-bold text-[var(--text-secondary)]">
              Dengarkan di {platformLabel(feature.platform)}
            </p>
          </a>
        </div>
      ) : null}

      {video && embed ? (
        <div className="mt-8">
          <div className="overflow-hidden rounded-[24px] bg-[var(--bg-contrast-band)]">
            <iframe
              src={embed}
              title={video.title}
              width="1280"
              height="720"
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="aspect-video h-auto w-full"
            />
          </div>
          <p className="mt-2 text-sm font-semibold text-[var(--text-secondary)]">Video · {video.title}</p>
        </div>
      ) : null}

      {rail.length > 0 ? (
        <div className="mt-8">
          <p className="text-sm font-bold text-[var(--text-secondary)]">Lagu lain · geser</p>
          <div className="hide-scrollbar mt-3 flex gap-3 overflow-x-auto" data-lenis-prevent>
            {rail.map((item) => (
              <a
                key={item.id || item.link}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-[148px] shrink-0"
                aria-label={`Buka ${item.title} di ${platformLabel(item.platform)}`}
              >
                {item.thumbnail_url ? (
                  <img
                    src={item.thumbnail_url}
                    alt={`Cover ${item.title}`}
                    width="360"
                    height="360"
                    loading="lazy"
                    className="aspect-square w-full rounded-[18px] object-cover"
                  />
                ) : null}
                <p className="mt-2 truncate text-sm font-extrabold text-[var(--text-primary)]">{item.title}</p>
                <p className="text-xs font-semibold text-[var(--text-secondary)]">{platformLabel(item.platform)}</p>
              </a>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}
