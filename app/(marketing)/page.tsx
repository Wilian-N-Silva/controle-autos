import FoundersSection from './sections/founders/founders'
import Footer from './sections/footer/footer'
import LPHeader from './sections/header/header'
import HelpSection from './sections/help/help'
import HeroSection from './sections/hero/hero'
import PlansSection from './sections/plans/plans'
import ShowcaseSection from './sections/showcase/showcase'
import SolutionSection from './sections/solutions/solutions'

export default function LandingPage() {
  return (
    <>
      <LPHeader />
      <main>
        <HeroSection />
        <ShowcaseSection />
        <SolutionSection />
        <FoundersSection />
        <PlansSection />
        <HelpSection />
      </main>
      <Footer />
    </>
  )
}
