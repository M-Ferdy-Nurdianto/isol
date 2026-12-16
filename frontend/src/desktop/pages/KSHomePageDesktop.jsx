import HomeSkeleton from '../../components/home-v2/HomeSkeleton'
import KSHero from '../../components/home/KSHero'
import KSUpcomingEvent from '../../components/home/KSUpcomingEvent'
import KSMemberPreview from '../../components/home/KSMemberPreview'
import FeaturedMusic from '../../components/FeaturedMusic'
import KSMerchShowcase from '../../components/home/KSMerchShowcase'
import KSNewsSection from '../../components/home/KSNewsSection'
import KSLeaderboard from '../../components/home/KSLeaderboard'
import KSFAQSection from '../../components/home/KSFAQSection'
import KSSocialSection from '../../components/home/KSSocialSection'
import KSFooter from '../../components/KSFooter'
import { useHomeData } from '../../shared/hooks/useHomeData'

export default function KSHomePageDesktop() {
  const { config = {}, events = [], pastEvents = [], members = [], faqs = [], news = [], music = [], merch = [], leaderboard = [], loading, error } = useHomeData()

  if (loading) {
    return (
      <div className="ks-zine min-h-screen overflow-x-clip">
        <HomeSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="ks-zine min-h-screen overflow-x-clip">
        <main className="flex min-h-[70svh] items-center">
          <div className="ks-shell py-24">
            <h1 className="ks-zine-title">Data panggung gagal dimuat.</h1>
            <p className="mt-4 max-w-md text-sm text-[var(--text-secondary)]">
              Sambungan ke server terputus. Coba muat ulang halaman.
            </p>
            <button type="button" onClick={() => window.location.reload()} className="ks-zine-btn ks-zine-btn-solid mt-8">
              Muat ulang
            </button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="ks-zine relative min-h-screen overflow-x-clip">
      <main>
        <KSHero
          config={config.hero_settings}
          events={events}
          members={members}
          groupPhoto={config.group_photo}
        />

        <KSUpcomingEvent
          events={events}
          pastEvents={pastEvents}
          config={config.events_section}
          labels={config.section_labels}
        />

        <KSMemberPreview
          members={members}
          config={config.about_us}
          labels={config.section_labels}
        />

        <FeaturedMusic music={music} labels={config.section_labels} />

        <KSMerchShowcase merch={merch} config={config} labels={config.section_labels} />

        <KSNewsSection
          news={news}
          config={config}
          labels={config.section_labels}
        />

        <KSLeaderboard
          members={members}
          labels={config.section_labels}
          initialLeaderboard={leaderboard}
        />

        <KSFAQSection
          faqs={faqs}
          config={config}
          labels={config.section_labels}
        />

        <KSSocialSection
          config={config}
          labels={config.section_labels}
        />
      </main>

      <KSFooter config={config} />
    </div>
  )
}
