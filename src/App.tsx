import { ExploreSection } from './components/ExploreSection';
import { FaqSection } from './components/FaqSection';
import { FooterSection } from './components/FooterSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { RepNovaSection } from './components/RepNovaSection';
import { SparkleField } from './components/SparkleField';

export function App() {
  return (
    <div className="nova-page">
      <div className="nova-scroll-sentinel" aria-hidden="true" />
      <SparkleField />
      <Navbar />
      <main className="nova-main">
        <HeroSection />
        <ExploreSection />
        <RepNovaSection />
        <FaqSection />
      </main>
      <FooterSection />
    </div>
  );
}

export default App;
