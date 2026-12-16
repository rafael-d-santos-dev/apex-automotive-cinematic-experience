import { TopBar } from './components/TopBar';
import { CinematicHero } from './components/CinematicHero';
import { DesignSection } from './components/DesignSection';
import { EngineeringSection } from './components/EngineeringSection';
import { PerformanceSection } from './components/PerformanceSection';
import { FinalRevealSection } from './components/FinalRevealSection';
import { CinematicFooter } from './components/CinematicFooter';
import { FlythroughChapter } from './components/FlythroughChapter';
import { StudioAtmosphere } from './components/StudioAtmosphere';

export default function App() {
  return (
    <>
      <StudioAtmosphere />
      <TopBar />
      <div className="relative z-10">
        <main id="main-content">
          <CinematicHero />
          <FlythroughChapter mode="entry">
            <DesignSection />
          </FlythroughChapter>
          <FlythroughChapter>
            <EngineeringSection />
          </FlythroughChapter>
          <FlythroughChapter>
            <PerformanceSection />
          </FlythroughChapter>
          <FlythroughChapter mode="finale">
            <FinalRevealSection />
          </FlythroughChapter>
        </main>
        <CinematicFooter />
      </div>
    </>
  );
}
