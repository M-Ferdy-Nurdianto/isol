import HomeSkeleton from '../../components/home-v2/HomeSkeleton'
import MobileHero from '../components/home-v2/MobileHero'
import MobileSchedule from '../components/home-v2/MobileSchedule'
import MobileFlavors from '../components/home-v2/MobileFlavors'
import MobileMusic from '../components/home-v2/MobileMusic'
import MobileNews from '../components/home-v2/MobileNews'
import MobileShop from '../components/home-v2/MobileShop'
import MobileBarista from '../components/home-v2/MobileBarista'
import MobileChannels from '../components/home-v2/MobileChannels'
import MobileFooter from '../components/home-v2/MobileFooter'
import { useHomeData } from '../../shared/hooks/useHomeData'

export default function KSHomePageMobile() {
  const { config = {}, events = [], members = [], news = [], music = [], merch = [], leaderboard = [], loading, error } = useHomeData()

  if (loading) {
    return (
      <div className="ks-page mobile-app-root min-h-screen overflow-x-clip">
        <div className="ks-grain" aria-hidden="true" />
        <HomeSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="ks-page mobile-app-root min-h-screen overflow-x-clip">
        <div className="ks-grain" aria-hidden="true" />
        <main className="flex min-h-[70svh] items-center px-5">
          <div>
            <h1 className="ks-title">Data panggung gagal dimuat.</h1>
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
              Sambungan ke server terputus. Coba muat ulang halaman.
            </p>
            <button type="button" onClick={() => window.location.reload()} className="ks-btn ks-btn-primary mt-6 w-full">
              Muat ulang
            </button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="ks-page mobile-app-root min-h-screen overflow-x-clip">
      <div className="ks-grain" aria-hidden="true" />

      <main className="overflow-x-clip">
        <MobileHero groupPhoto={config.group_photo} nextEvent={events[0]} />
        <MobileSchedule events={events} config={config.events_section} />
        <MobileFlavors members={members} />
        <MobileMusic music={music} />
        <MobileNews news={news} />
        <MobileShop merch={merch} config={config} />
        <MobileBarista leaderboard={leaderboard} />
        <MobileChannels config={config} />
      </main>

      <MobileFooter config={config} />
    </div>
  )
}
