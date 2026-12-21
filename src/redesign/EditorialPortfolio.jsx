import React, { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HeroEditorial } from './sections/HeroEditorial';
import { ArchAndAbout } from './sections/ArchAndAbout';
import { JourneyDial } from './sections/JourneyDial';
import { ServicesAndBuilder } from './sections/ServicesAndBuilder';
import { WorkShowcase } from './sections/WorkShowcase';
import { PhysicsSkillsPit } from './sections/PhysicsSkillsPit';
import { CertificationsLedger } from './sections/CertificationsLedger';
import { ContactEditorial } from './sections/ContactEditorial';
import { KineticMarquee } from './components/KineticMarquee';
import './styles/editorial.css';

/**
 * Unified Editorial Redesign Portfolio.
 * - Does NOT instantiate Lenis (respects global window.lenis from App.jsx).
 * - Shared EditorialNavbar, ThemePaletteProvider, AmbientMotionLayer,
 *   and single bottom-right ROSA AI trigger live in App.jsx.
 */
export function EditorialPortfolio({ profile, about, projects, onSwitchToClassic }) {
  useEffect(() => {
    document.body.classList.add('editorial-view-active');

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
      document.body.classList.remove('editorial-view-active');
    };
  }, []);

  return (
    <div className="editorial-root">
      <HeroEditorial profile={profile} />
      <KineticMarquee mobileOnly />
      <ArchAndAbout profile={profile} about={about} />
      <KineticMarquee />
      <JourneyDial />
      <ServicesAndBuilder profile={profile} />
      <KineticMarquee
        reverse
        subtle
        items={[
          'CUSTOM CMS & WEBGL',
          'ANIMATION & MOTION',
          'ESPORTS & BRAND GFX',
          'LOCAL AI & AUTOMATION',
          'ZERO SAAS LOCK-IN',
          '100% CODE OWNERSHIP',
        ]}
      />
      <WorkShowcase projects={projects} />
      <PhysicsSkillsPit profile={profile} about={about} />
      <CertificationsLedger />
      <ContactEditorial profile={profile} onSwitchToClassic={onSwitchToClassic} />
    </div>
  );
}

export default EditorialPortfolio;
