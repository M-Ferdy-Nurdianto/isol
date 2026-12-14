import DesktopFooter from '../../components/home-v2/DesktopFooter'
import DesktopHero from '../../components/home-v2/DesktopHero'
import ScheduleSection from '../../components/home-v2/ScheduleSection'
import DesktopFlavors from '../../components/home-v2/DesktopFlavors'
import DesktopMusic from '../../components/home-v2/DesktopMusic'
import DesktopNews from '../../components/home-v2/DesktopNews'
import DesktopShop from '../../components/home-v2/DesktopShop'
import DesktopBarista from '../../components/home-v2/DesktopBarista'
import DesktopChannels from '../../components/home-v2/DesktopChannels'
import HomeSkeleton from '../../components/home-v2/HomeSkeleton'
import { useHomeData } from '../../shared/hooks/useHomeData'

export default function KSHomePageDesktop() {
  const { config = {}, events = [], members = [], news = [], music = [], merch = [], leaderboard = [], loading, error } = useHomeData()

  if (loading) {
    return (
      <div className="ks-page min-h-screen overflow-x-clip">
        <div className="ks-grain" aria-hidden="true" />
        <HomeSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="ks-page min-h-screen overflow-x-clip">
        <div className="ks-grain" aria-hidden="true" />
        <main className="flex min-h-[70svh] items-center">
          <div className="ks-shell py-24">
            <h1 className="ks-title">Data panggung gagal dimuat.</h1>
            <p className="ks-body mt-4 max-w-md text-[var(--text-secondary)]">
              Sambungan ke server terputus. Coba muat ulang halaman.
            </p>
            <button type="button" onClick={() => window.location.reload()} className="ks-btn ks-btn-primary mt-8">
              Muat ulang
            </button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="ks-page relative min-h-screen overflow-x-clip">
      <div className="ks-texture-fixed" aria-hidden="true" />
      <div className="ks-texture-animated" aria-hidden="true" />
      <div className="ks-grain" aria-hidden="true" />

      <main className="relative z-10">
        <DesktopHero
          config={config.hero_settings}
          groupPhoto={config.group_photo}
          nextEvent={events[0]}
        />
        <ScheduleSection
          events={events}
          photo={config.group_photo?.url}
          config={config.events_section}
        />
        <DesktopFlavors members={members} />
        <DesktopMusic music={music} />
        <DesktopNews news={news} />
        <DesktopShop merch={merch} config={config} />
        <DesktopBarista leaderboard={leaderboard} />
        <DesktopChannels config={config} />
      </main>

      <DesktopFooter config={config} />
    </div>
  )
}
