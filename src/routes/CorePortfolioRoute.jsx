import React, { useEffect, Suspense, lazy } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { aboutData } from '../data';
import { EditorialPortfolio } from '../redesign/EditorialPortfolio';
import { HeroSection } from '../components/HeroSection';
import Story from '../components/Story';
import { NarrativeAbout } from '../components/NarrativeAbout';
import { WorkProjects } from '../components/WorkProjects';
import { RecruiterSection } from '../components/RecruiterSection';
import { ServicesAtelier } from '../components/ServicesAtelier';
import { GalleryPreview } from '../components/GalleryPreview';
const Certificates = lazy(() => import('../components/Certificates'));

export function CorePortfolioRoute({ viewMode = 'editorial', onSetViewMode }) {
  const { data, fetchPortfolioData } = usePortfolioStore();

  useEffect(() => {
    fetchPortfolioData();
  }, [fetchPortfolioData]);

  const handleSetViewMode = (nextMode) => {
    if (typeof onSetViewMode === 'function') {
      onSetViewMode(nextMode);
    }
  };

  if (viewMode === 'editorial') {
    return (
      <EditorialPortfolio
        profile={data?.profile}
        about={data?.about || aboutData}
        projects={data?.projects}
        onSwitchToClassic={() => handleSetViewMode('classic')}
      />
    );
  }

  return (
    <div className="w-full relative">
      <HeroSection />
      <Story />
      <NarrativeAbout />
      <WorkProjects />
      <RecruiterSection />
      <ServicesAtelier />
      <Suspense
        fallback={
          <div className="py-24 text-center bg-[#020209]">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#00d4ff]"></div>
            <p className="mt-2 text-xs font-mono text-gray-400">Loading Certificates...</p>
          </div>
        }
      >
        <Certificates />
      </Suspense>
      <GalleryPreview />
    </div>
  );
}
