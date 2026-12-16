import { MotionConfig } from 'motion/react';
import { useEffect, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { CraftSection } from './components/CraftSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { IdentitySection } from './components/IdentitySection';
import { ClickShockwave, PointerField } from './components/MotionPrimitives';
import { Navbar, type NavSectionId } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { StackSection } from './components/StackSection';

export function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('intro');
  const [fxEnabled, setFxEnabled] = useState(true);

  useEffect(() => {
    const ids: NavSectionId[] = [
      'intro',
      'identity',
      'craft',
      'stack',
      'projects',
      'contact',
    ];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id as NavSectionId);
        }
      },
      {
        rootMargin: '-28% 0px -52% 0px',
        threshold: [0.1, 0.3, 0.55],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh bg-[#09090B] text-[#F5F2EB]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <div
          aria-hidden="true"
          className="bg-editorial-grid pointer-events-none fixed inset-0 -z-20 opacity-65"
        />

        <PointerField fxEnabled={fxEnabled} />
        <ClickShockwave fxEnabled={fxEnabled} />

        <Navbar
          activeSection={activeSection}
          fxEnabled={fxEnabled}
          onToggleFx={() => setFxEnabled((prev) => !prev)}
        />

        <main id="main-content" tabIndex={-1} className="relative z-20 outline-none">
          <HeroSection fxEnabled={fxEnabled} />
          <IdentitySection />
          <CraftSection />
          <StackSection />
          <ProjectsSection />
          <ContactSection fxEnabled={fxEnabled} />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}

export default App;
