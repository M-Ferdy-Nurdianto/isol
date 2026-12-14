import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { FaMusic, FaSpotify, FaYoutube, FaPlay, FaExternalLinkAlt, FaTimes } from 'react-icons/fa'

import DesktopFooter from '../../components/home-v2/DesktopFooter'
import FooterWithConfig from '../../components/home-v2/FooterWithConfig'
import api from '../../lib/api'

const extractYouTubeID = (url) => {
  const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/
  const match = url.match(regExp)
  return (match && match[7].length === 11) ? match[7] : false
}

const getSpotifyEmbedUrl = (url, themeColor) => {
  let embed = url.replace('open.spotify.com/', 'open.spotify.com/embed/')
  if (themeColor === '#121212' || themeColor === '#000000') {
    if (!embed.includes('theme=0')) {
      embed += (embed.includes('?') ? '&' : '?') + 'utm_source=generator&theme=0'
    }
  } else if (!themeColor) {
    embed = embed.replace('&theme=0', '').replace('?theme=0', '')
  }
  return embed
}


const PlayerModal = ({ track, onClose }) => {
  const embedUrl = `https://www.youtube.com/embed/${extractYouTubeID(track.link)}?autoplay=1`

  return (
    <div data-lenis-prevent className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90" onClick={onClose}></div>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-4xl bg-[var(--surface)] rounded-2xl border border-[var(--border)] overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] bg-[var(--surface)]">
          <div className="flex items-center gap-3">
            <FaYoutube className="text-red-500 text-xl" />
            <h3 className="font-bold text-[var(--text-primary)] line-clamp-1">{track.title}</h3>
          </div>
          <button onClick={onClose} className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 rounded-lg transition-all">
            <FaTimes />
          </button>
        </div>
        <div className="w-full bg-black flex items-center justify-center min-h-[50vh]">
          <div className="relative w-full pt-[56.25%]">
            <iframe
              src={embedUrl}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

// In-memory cache for instantaneous, zero-animation page switching
let cachedMusicTracks = null

const KSMusicPage = () => {
  const [tracks, setTracks] = useState(() => cachedMusicTracks || [])
  const [loading, setLoading] = useState(() => !cachedMusicTracks)
  const [selectedTrack, setSelectedTrack] = useState(null)

  useEffect(() => {
    fetchTracks()
  }, [])

  const fetchTracks = async () => {
    try {
      if (!cachedMusicTracks) setLoading(true)
      const res = await api.get('/music')
      const fetched = res.data.data || []
      cachedMusicTracks = fetched
      setTracks(fetched)
    } catch (error) {
      console.error('Failed to fetch music', error)
    } finally {
      setLoading(false)
    }
  }

  const youtubeTracks = tracks.filter(t => t.platform === 'youtube')
  const spotifyTracks = tracks.filter(t => t.platform === 'spotify')

  return (
    <div className="min-h-screen bg-background text-text-primary overflow-x-hidden">
      

      <main className="pt-20 sm:pt-28">
        {/* Hero */}
        <section className="relative py-10 sm:py-32 px-4 overflow-hidden bg-background bg-pattern-grid">
          <div className="container mx-auto max-w-7xl relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 sm:w-24 sm:h-24 rounded-2xl sm:rounded-3xl bg-primary/10 mb-4 sm:mb-6">
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <FaMusic className="text-primary text-xl sm:text-4xl" />
                </motion.div>
              </div>
              <p className="text-[10px] sm:text-xs font-black tracking-[0.35em] text-primary uppercase mb-2 sm:mb-3">Discography</p>
              <h1 className="text-3xl sm:text-7xl md:text-8xl font-black tracking-tight text-text-primary leading-none mb-3 sm:mb-4">
                OUR<br /><span className="text-primary">MUSIC</span>
              </h1>
              <p className="text-base text-text-secondary max-w-md mx-auto leading-relaxed">
                Setiap lagu Kohi Sekai adalah cerita — hangat seperti secangkir kopi di pagi hari.
              </p>

              {/* Spotify CTA */}
              <motion.a
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                href="https://open.spotify.com/artist/5k89pO7XY1xNhiZWJ8IGaW"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 mt-8 bg-[#1DB954] hover:bg-[#17a349] text-white font-black text-sm uppercase tracking-widest px-6 py-3 rounded-full transition-all shadow-lg shadow-[#1DB954]/30 hover:-translate-y-0.5"
              >
                <FaSpotify size={18} />
                Dengarkan di Spotify
              </motion.a>
            </motion.div>
          </div>
        </section>

        {/* Music List */}
        <section className="py-12 sm:py-20 px-4 bg-surface">
          <div className="container mx-auto max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-8"
            >
              <p className="text-xs font-black tracking-[0.5em] text-primary uppercase mb-2">Tracklist</p>
              <h2 className="text-3xl sm:text-4xl font-black text-text-primary tracking-tight">Katalog Musik</h2>
            </motion.div>

            {loading ? (
              <div className="flex justify-center py-20">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : spotifyTracks.length > 0 ? (
              <div className="space-y-4">
                {spotifyTracks.map((track, i) => (
                  <motion.div
                    key={track.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.1 }}
                    className="relative rounded-2xl p-1 shadow-xl transition-all overflow-hidden border"
                    style={{
                      backgroundColor: track.theme_color || 'var(--surface)',
                      borderColor: track.theme_color ? `${track.theme_color}60` : 'var(--border)'
                    }}
                  >
                    <iframe 
                      style={{ borderRadius: '12px' }} 
                      src={getSpotifyEmbedUrl(track.link, track.theme_color)} 
                      width="100%" 
                      height="152" 
                      frameBorder="0" 
                      allowFullScreen="" 
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
                      loading="lazy"
                    ></iframe>

                    {/* Jika admin memilih custom warna selain hitam/asli, beri lapisan tint elegan tanpa mewarnai foto cover */}
                    {track.theme_color && track.theme_color !== '#121212' && track.theme_color !== '#000000' && (
                      <div
                        className="absolute inset-1 pointer-events-none rounded-[12px]"
                        style={{
                          backgroundColor: track.theme_color,
                          mixBlendMode: 'color',
                          opacity: 0.65,
                          clipPath: 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, 16px 16px, 16px 136px, 136px 136px, 136px 16px, 16px 16px)'
                        }}
                      />
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="py-20 text-center text-text-secondary bg-background/50 rounded-2xl border border-dashed border-border">
                Belum ada musik Spotify yang dirilis.
              </div>
            )}
          </div>
        </section>

        {/* YouTube section */}
        <section className="py-20 sm:py-32 px-4 bg-background relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-accent/5 blur-[120px] pointer-events-none" />

          <div className="container mx-auto max-w-7xl relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-12"
            >
              <div>
                <p className="text-xs font-black tracking-[0.5em] text-accent uppercase mb-3">Video</p>
                <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter text-text-primary leading-none">
                  WATCH<br /><span className="text-accent">US IN YOUTUBE</span>
                </h2>
              </div>
              <a
                href="https://youtube.com/@KohiSekai"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-accent hover:text-accent/80 transition-colors whitespace-nowrap"
              >
                YouTube Channel
                <FaExternalLinkAlt size={12} />
              </a>
            </motion.div>

            {loading ? (
              <div className="flex justify-center py-10">
                <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : youtubeTracks.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {youtubeTracks.map((track, i) => (
                  <motion.div
                    key={track.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => setSelectedTrack(track)}
                    className="group relative aspect-video rounded-2xl bg-surface border border-border hover:border-accent/40 overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <img src={track.thumbnail_url} alt={track.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <div className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
                        <FaPlay size={20} className="ml-1" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-black/85 border-t border-white/10">
                      <p className="font-bold text-white line-clamp-1">{track.title}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: (i - 1) * 0.1 }}
                    className="group relative aspect-video rounded-2xl bg-surface border border-border overflow-hidden transition-all duration-300"
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="flex flex-col items-center gap-3 text-text-secondary/30">
                        <FaYoutube size={40} className="group-hover:text-[#FF0000]/50 transition-colors" />
                        <span className="text-xs font-black tracking-widest uppercase">Segera Hadir</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <FooterWithConfig />

      <AnimatePresence>
        {selectedTrack && (
          <PlayerModal track={selectedTrack} onClose={() => setSelectedTrack(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}

export default KSMusicPage

