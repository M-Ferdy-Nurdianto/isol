import { useEffect, useRef, useState } from 'react'
import { FaExternalLinkAlt, FaPlay, FaSpotify, FaTimes, FaYoutube } from 'react-icons/fa'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import FooterWithConfig from '../../components/home-v2/FooterWithConfig'
import CoffeePatternBg from '../../components/ui/CoffeePatternBg'
import { resolveMusicCover, youtubeEmbed, youtubeThumb } from '../../components/home-v2/homeUtils'
import { findSocialUrl } from '../../components/home-v2/socialUtils'
import { useTheme } from '../../context/ThemeContext'
import api from '../../lib/api'

const getSpotifyEmbedUrl = (url, isDark) => {
  const base = String(url || '').replace('open.spotify.com/', 'open.spotify.com/embed/')
  if (!base) return ''
  const sep = base.includes('?') ? '&' : '?'
  return isDark ? `${base}${sep}utm_source=generator&theme=0` : `${base}${sep}utm_source=generator`
}

const PlayerModal = ({ track, onClose }) => {
  const reduceMotion = useReducedMotion()
  const embedUrl = youtubeEmbed(track?.link, true)

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={track?.title || 'YouTube Player'}
    >
      <div className="absolute inset-0 bg-[#14100D]/90" onClick={onClose} />
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
        className="relative z-10 w-full max-w-4xl overflow-hidden rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <FaYoutube className="shrink-0 text-lg text-[var(--accent-text)]" aria-hidden="true" />
            <h3 className="truncate text-sm font-bold text-[var(--text-primary)]">{track.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pemutar video"
            className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <FaTimes size={13} aria-hidden="true" />
          </button>
        </div>
        <div className="aspect-video w-full bg-[#14100D]">
          <iframe
            src={embedUrl}
            title={track.title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </motion.div>
    </div>
  )
}

let cachedMusicTracks = null
let cachedMusicMembers = null
let cachedMusicSocials = null
let cachedMusicSettings = null

const KSMusicPageDesktop = () => {
  const { theme } = useTheme()
  const [tracks, setTracks] = useState(() => cachedMusicTracks || [])
  const [members, setMembers] = useState(() => cachedMusicMembers || [])
  const [socialLinks, setSocialLinks] = useState(() => cachedMusicSocials || [])
  const [musicSettings, setMusicSettings] = useState(() => cachedMusicSettings || {})
  const [loading, setLoading] = useState(() => !cachedMusicTracks)
  const playerStageRef = useRef(null)
  const [modalTrack, setModalTrack] = useState(null)
  const [activeVideoIndex, setActiveVideoIndex] = useState(0)
  const [playingInline, setPlayingInline] = useState(false)
  const [archiveVisibleCount, setArchiveVisibleCount] = useState(6)
  const [selectedSpotifyCover, setSelectedSpotifyCover] = useState(null)

  useEffect(() => {
    Promise.allSettled([api.get('/music'), api.get('/members'), api.get('/config')])
      .then(([musicRes, membersRes, configRes]) => {
        if (musicRes.status === 'fulfilled' && musicRes.value.data?.data) {
          const fetched = musicRes.value.data.data || []
          cachedMusicTracks = fetched
          setTracks(fetched)
        }
        if (membersRes.status === 'fulfilled' && membersRes.value.data?.data) {
          const filtered = (membersRes.value.data.data || []).filter((m) => m.member_id !== 'group')
          cachedMusicMembers = filtered
          setMembers(filtered)
        }
        if (configRes.status === 'fulfilled' && configRes.value.data?.data) {
          const cfgData = configRes.value.data.data
          const rawSocial = cfgData.social_links
          cachedMusicSocials = rawSocial
          setSocialLinks(rawSocial)
          let parsedMusicCfg = {}
          if (cfgData.music_settings) {
            try {
              parsedMusicCfg =
                typeof cfgData.music_settings === 'string'
                  ? JSON.parse(cfgData.music_settings)
                  : cfgData.music_settings
            } catch {
              parsedMusicCfg = {}
            }
          }
          cachedMusicSettings = parsedMusicCfg || {}
          setMusicSettings(cachedMusicSettings)
        }
      })
      .catch((error) => console.error('Failed to fetch music', error))
      .finally(() => setLoading(false))
  }, [])

  const youtubeTracks = tracks.filter((t) => String(t.platform).toLowerCase() === 'youtube')
  const spotifyTracks = tracks.filter((t) => String(t.platform).toLowerCase() === 'spotify')
  const featuredVideo = youtubeTracks[activeVideoIndex] || youtubeTracks[0] || null
  const activeVinylCover =
    selectedSpotifyCover || resolveMusicCover(spotifyTracks[0]) || resolveMusicCover(featuredVideo) || null
  const hasMultipleVideos = youtubeTracks.length > 1
  const playlistVideos = youtubeTracks.slice(0, 5)
  const archiveVideos = youtubeTracks.slice(5)
  const visibleArchiveVideos = archiveVideos.slice(0, archiveVisibleCount)
  const remainingArchiveCount = Math.max(0, archiveVideos.length - visibleArchiveVideos.length)
  const spotifyUrl = findSocialUrl(socialLinks, 'spotify')
  const youtubeChannelUrl = findSocialUrl(socialLinks, 'youtube')
  const activeYoutubeUrl = featuredVideo?.link || youtubeChannelUrl
  const isDark = theme === 'dark'

  const handleSelectVideo = (idx) => {
    setActiveVideoIndex(idx)
    setPlayingInline(true)
    playerStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const lineupLabel =
    members.length > 0
      ? members.map((m) => m.nama_panggung || m.name).filter(Boolean).join(' · ')
      : 'Kohi Latte Dea · Kohi Macchiato Faatin · Kohi Affogato Vinci'

  return (
    <div className="ks-zine relative min-h-screen overflow-x-clip">
      <main>
        <section
          className="relative overflow-hidden border-b border-[var(--border-subtle)] py-10 lg:py-16"
          aria-label="Discography Hero"
        >
          <CoffeePatternBg variant="roast-grid" watermarkText="MUSIC" />

          <div className="ks-shell relative z-10 grid items-end gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-8">
              <span className="ks-mono-label block text-[var(--accent-text)]">
                DISCOGRAPHY
              </span>

              <h1 className="ks-hero-h1 mt-3">
                <span className="block">OUR</span>
                <span className="block text-[var(--accent-text)]">MUSIC</span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {String(musicSettings.hero_desc || '').trim() ||
                  'Setiap lagu Kohi Sekai menyimpan cerita hangat yang menemani harimu, seperti secangkir kopi favorit di meja pertama.'}
              </p>
            </div>

            <div className="flex flex-col justify-between gap-5 border-t border-[var(--border-subtle)] pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <div className="space-y-1.5">
                {loading ? (
                  <div className="my-1 h-4 w-36 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                ) : (
                  <p className="ks-mono-label text-[var(--text-primary)]">
                    {spotifyTracks.length} TRACKS · {youtubeTracks.length} VIDEOS
                  </p>
                )}
                <p className="text-xs text-[var(--text-secondary)]">
                  Tersedia di Spotify dan YouTube.
                </p>
              </div>

              {loading && !spotifyUrl ? (
                <div className="h-11 w-full rounded-[4px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
              ) : spotifyUrl ? (
                <a
                  href={spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ks-zine-btn w-full justify-between bg-[var(--bg-contrast-band)] px-5 text-xs uppercase tracking-[0.08em] text-[var(--text-on-dark)] transition-colors hover:bg-[var(--accent-action)] hover:text-[var(--on-primary)]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <FaSpotify size={15} aria-hidden="true" />
                    <span>LISTEN ON SPOTIFY</span>
                  </span>
                  <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </div>
          </div>
        </section>

        <section
          className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-14 lg:py-20"
          aria-label="Tracklist Spotify"
        >
          <CoffeePatternBg variant="vinyl-ripples" coverUrl={activeVinylCover} />

          <div className="ks-shell relative z-10">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
              <h2 className="ks-zine-title">
                {String(musicSettings.spotify_title || '').trim() || 'Spotify Releases'}
              </h2>
              {loading ? (
                <div className="h-3.5 w-28 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
              ) : (
                <span className="ks-mono-label rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[var(--text-muted)]">
                  {spotifyTracks.length} TRACKS
                </span>
              )}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2" aria-busy="true" aria-label="Memuat rilisan Spotify">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="flex flex-col gap-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-3.5 sm:p-4"
                  >
                    <div className="flex items-center justify-between gap-3 px-0.5 py-2">
                      <div className="flex items-center gap-3">
                        <div className="h-3.5 w-6 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                        <div className="h-6 w-40 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                      </div>
                      <div className="h-3.5 w-16 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                    </div>
                    <div className="h-[152px] w-full rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
                  </div>
                ))}
              </div>
            ) : spotifyTracks.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {spotifyTracks.map((track, idx) => (
                  <article
                    key={track.id || track.link || idx}
                    onClick={() => setSelectedSpotifyCover(resolveMusicCover(track))}
                    className="flex flex-col justify-between gap-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-3.5 sm:p-4"
                  >
                    <div className="flex items-center justify-between gap-3 px-0.5">
                      <h3 className="ks-zine-display min-w-0 truncate text-2xl text-[var(--text-primary)]">
                        {track.title || `Track ${idx + 1}`}
                      </h3>

                      <a
                        href={track.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[4px] border border-[var(--border-subtle)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent-action)] hover:text-[var(--accent-text)]"
                        aria-label={`Buka ${track.title} di Spotify`}
                      >
                        <FaExternalLinkAlt size={11} aria-hidden="true" />
                      </a>
                    </div>

                    <div className="overflow-hidden rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                      <iframe
                        title={track.title || `Spotify Track ${idx + 1}`}
                        src={getSpotifyEmbedUrl(track.link, isDark)}
                        width="100%"
                        height="152"
                        frameBorder="0"
                        allowFullScreen=""
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        loading="lazy"
                      />
                    </div>
                  </article>
                ))}

                {spotifyTracks.length % 2 === 1 && spotifyUrl ? (
                  <div className="flex flex-col justify-between gap-5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-contrast-band)] p-6 text-[var(--text-on-dark)]">
                    <div>
                      <h3 className="ks-zine-display text-3xl text-[#F4EFE6]">
                        All Releases on Spotify
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-on-dark-muted)]">
                        {String(musicSettings.artist_desc || '').trim() ||
                          'Ikuti halaman artis Kohi Sekai untuk mendapat notifikasi saat single berikutnya dirilis.'}
                      </p>
                    </div>

                    <a
                      href={spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ks-zine-btn w-full justify-between bg-[#E8944A] px-5 text-xs uppercase tracking-[0.08em] text-[#1A1512] hover:bg-[#DDA06A]"
                    >
                      <span>Open Artist Profile</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-14 text-center text-sm text-[var(--text-secondary)]">
                Belum ada musik Spotify yang dirilis.
              </div>
            )}
          </div>
        </section>

        <section
          className="relative overflow-hidden py-14 lg:py-20"
          aria-label="Watch On YouTube"
        >
          <CoffeePatternBg variant="vinyl-ripples" coverUrl={resolveMusicCover(featuredVideo)} />

          <div className="ks-shell relative z-10">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
              <h2 className="ks-zine-title">
                {String(musicSettings.youtube_title || '').trim() || 'Watch On YouTube'}
              </h2>

              {youtubeChannelUrl ? (
                <a
                  href={youtubeChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ks-mono-label inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-[var(--accent-text)] transition-opacity hover:opacity-80"
                >
                  <span>YOUTUBE CHANNEL</span>
                  <FaExternalLinkAlt size={11} aria-hidden="true" />
                </a>
              ) : null}
            </div>

            {loading ? (
              <div className="grid items-start gap-6 lg:grid-cols-12 lg:items-stretch" aria-busy="true" aria-label="Memuat video YouTube">
                <div className="overflow-hidden rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] lg:col-span-7">
                  <div className="aspect-video w-full bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                  <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div className="space-y-2">
                      <div className="h-4 w-24 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                      <div className="h-6 w-64 max-w-full rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                    </div>
                    <div className="h-11 w-40 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] motion-safe:animate-pulse" />
                  </div>
                </div>
                <div className="lg:relative lg:col-span-5">
                  <div className="flex flex-col gap-2.5 lg:absolute lg:inset-0">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <div
                        key={n}
                        className="flex min-h-[76px] flex-1 items-center gap-3 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 lg:min-h-0"
                      >
                        <div className="h-3.5 w-5 shrink-0 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                        <div className="aspect-video w-20 shrink-0 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse xl:w-24" />
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="h-3 w-16 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                          <div className="h-4 w-full rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : featuredVideo ? (
              <>
                <div className="grid items-start gap-6 lg:grid-cols-12 lg:items-stretch">
                  <div
                    ref={playerStageRef}
                    className={`overflow-hidden rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] ${
                      hasMultipleVideos ? 'lg:col-span-7' : 'lg:col-span-8'
                    }`}
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-[#14100D]">
                      {playingInline && youtubeEmbed(featuredVideo.link, true) ? (
                        <iframe
                          src={youtubeEmbed(featuredVideo.link, true)}
                          title={featuredVideo.title}
                          width="1280"
                          height="720"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          className="h-full w-full"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPlayingInline(true)}
                          className="group relative block h-full w-full text-left"
                          aria-label={`Putar video ${featuredVideo.title}`}
                        >
                          {featuredVideo.thumbnail_url || youtubeThumb(featuredVideo.link) ? (
                            <img
                              src={featuredVideo.thumbnail_url || youtubeThumb(featuredVideo.link)}
                              alt={featuredVideo.title}
                              width="1280"
                              height="720"
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                          <div className="absolute inset-0 bg-[#14100D]/30 transition-colors group-hover:bg-[#14100D]/15" />
                          <span className="absolute bottom-4 left-4 z-10 inline-flex min-h-[44px] items-center gap-2.5 rounded-[4px] bg-[var(--accent-action)] px-4 text-xs font-bold uppercase tracking-[0.08em] text-[var(--on-primary)] sm:bottom-5 sm:left-5">
                            <FaPlay size={11} aria-hidden="true" />
                            <span>Play Video</span>
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                      <div className="min-w-0">
                        <span className="ks-mono-label inline-block rounded-[2px] bg-[var(--accent-action)] px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-[var(--on-primary)]">
                          NOW PLAYING
                        </span>
                        <h3 className="ks-zine-display mt-2 line-clamp-2 text-xl leading-[1.05] text-[var(--text-primary)] sm:text-2xl">
                          {featuredVideo.title}
                        </h3>
                      </div>

                      {activeYoutubeUrl ? (
                        <a
                          href={activeYoutubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ks-zine-btn ks-zine-btn-outline shrink-0 whitespace-nowrap text-xs uppercase tracking-[0.06em]"
                        >
                          <span>Tonton di YouTube</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : null}
                    </div>
                  </div>

                  {hasMultipleVideos ? (
                    <div className="lg:relative lg:col-span-5">
                      <div className="flex flex-col gap-2.5 lg:absolute lg:inset-0">
                        {playlistVideos.map((track, idx) => {
                          const active = track.id === featuredVideo.id
                          const thumb = track.thumbnail_url || youtubeThumb(track.link)
                          return (
                            <button
                              key={track.id || idx}
                              type="button"
                              onClick={() => handleSelectVideo(idx)}
                              data-youtube-playlist-item
                              className={`flex min-h-[76px] flex-1 items-center gap-3 rounded-[4px] border px-3 py-2 text-left transition-colors lg:min-h-0 ${
                                active
                                  ? 'border-[var(--accent-action)] bg-[var(--bg-surface)]'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-card)]'
                              }`}
                            >
                              <span className="ks-mono-label w-5 shrink-0 text-[var(--accent-text)]">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <div className="aspect-video w-20 shrink-0 overflow-hidden rounded-[2px] bg-[#14100D] xl:w-24">
                                {thumb ? <img src={thumb} alt={track.title} className="h-full w-full object-cover" /> : null}
                              </div>
                              <div className="min-w-0 flex-1">
                                {active ? (
                                  <span className="ks-mono-label mb-0.5 block text-[var(--accent-text)]">
                                    NOW PLAYING
                                  </span>
                                ) : null}
                                <span className="line-clamp-2 text-[13px] font-bold leading-tight text-[var(--text-primary)] xl:text-sm xl:leading-snug">
                                  {track.title}
                                </span>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col justify-between gap-6 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-6 sm:p-7 lg:col-span-4">
                      <div className="space-y-4">
                        <span className="ks-mono-label block text-[var(--accent-text)]">
                          {String(featuredVideo.title || '').toLowerCase().includes('dance')
                            ? 'DANCE VIDEO'
                            : 'MUSIC VIDEO'}
                        </span>

                        <h3 className="ks-zine-display text-3xl leading-[0.94] text-[var(--text-primary)] sm:text-4xl">
                          {featuredVideo.title}
                        </h3>

                        <div className="border-t border-[var(--border-subtle)] pt-4">
                          <span className="ks-mono-label block text-[var(--text-muted)]">
                            PERFORMED BY
                          </span>
                          <p className="mt-1.5 text-sm font-semibold leading-relaxed text-[var(--text-secondary)]">
                            {lineupLabel}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-5">
                        <button
                          type="button"
                          onClick={() => setModalTrack(featuredVideo)}
                          className="ks-zine-btn ks-zine-btn-solid w-full uppercase tracking-[0.06em]"
                        >
                          <FaPlay size={11} aria-hidden="true" />
                          <span>Tonton Layar Penuh</span>
                        </button>

                        {youtubeChannelUrl ? (
                          <a
                            href={youtubeChannelUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ks-zine-btn ks-zine-btn-outline w-full uppercase tracking-[0.06em]"
                          >
                            <span>Open YouTube Channel</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        ) : null}
                      </div>
                    </div>
                  )}
                </div>

                {archiveVideos.length > 0 ? (
                  <div className="mt-12 border-t border-[var(--border-subtle)] pt-10" data-testid="more-videos-section">
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                      <h3 className="ks-zine-display text-3xl text-[var(--text-primary)] sm:text-4xl">
                        More Videos
                      </h3>
                      <span className="ks-mono-label text-[var(--text-muted)]">
                        {visibleArchiveVideos.length} / {archiveVideos.length} VIDEO
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {visibleArchiveVideos.map((track, offset) => {
                        const idx = offset + 5
                        const active = track.id === featuredVideo.id
                        const thumb = track.thumbnail_url || youtubeThumb(track.link)
                        return (
                          <button
                            key={track.id || idx}
                            type="button"
                            data-archive-video
                            onClick={() => handleSelectVideo(idx)}
                            className={`flex flex-col overflow-hidden rounded-[4px] border p-3 text-left transition-colors ${
                              active
                                ? 'border-[var(--accent-action)] bg-[var(--bg-surface)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-card)]'
                            }`}
                          >
                            <div className="relative aspect-video w-full overflow-hidden rounded-[2px] bg-[#14100D]">
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={track.title}
                                  width="640"
                                  height="360"
                                  loading="lazy"
                                  className="h-full w-full object-cover"
                                />
                              ) : null}
                            </div>
                            {active ? (
                              <span className="ks-mono-label mt-3 block text-[var(--accent-text)]">
                                NOW PLAYING
                              </span>
                            ) : null}
                            <span className={`${active ? 'mt-1' : 'mt-3'} line-clamp-2 text-sm font-bold leading-snug text-[var(--text-primary)]`}>
                              {track.title}
                            </span>
                          </button>
                        )
                      })}
                    </div>

                    {remainingArchiveCount > 0 || youtubeChannelUrl ? (
                      <div className="mt-8 flex flex-wrap items-center gap-3">
                        {remainingArchiveCount > 0 ? (
                          <button
                            type="button"
                            onClick={() => setArchiveVisibleCount((prev) => prev + 6)}
                            className="ks-zine-btn ks-zine-btn-solid text-xs uppercase tracking-[0.06em]"
                          >
                            Tampilkan Lebih Banyak (+{remainingArchiveCount} Video)
                          </button>
                        ) : null}

                        {youtubeChannelUrl ? (
                          <a
                            href={youtubeChannelUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ks-zine-btn ks-zine-btn-outline text-xs uppercase tracking-[0.06em]"
                          >
                            <span>YouTube Channel</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </>
            ) : (
              <div className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
                <FaYoutube className="mx-auto text-3xl text-[var(--text-muted)]" aria-hidden="true" />
                <p className="mt-3 text-sm font-bold text-[var(--text-secondary)]">
                  Video YouTube resmi segera hadir.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      <FooterWithConfig />

      <AnimatePresence>
        {modalTrack ? <PlayerModal track={modalTrack} onClose={() => setModalTrack(null)} /> : null}
      </AnimatePresence>
    </div>
  )
}

export default KSMusicPageDesktop
