import React, { Suspense, lazy } from 'react';
import { Construction, CheckCircle2, Clock, Layout } from 'lucide-react';

/**
 * Fallback component rendered while a dummy website template is being built
 * or asynchronously loaded by the application.
 */
export function TemplatePlaceholder({
  title = 'Website Template',
  category = 'Showcase',
  isPreview = false,
  device = 'desktop',
  onClose
}) {
  return (
    <div
      className={`w-full h-full min-h-[320px] flex flex-col items-center justify-center p-6 text-center select-none ${
        isPreview ? 'bg-[#060913]' : 'bg-[#070b19]'
      }`}
    >
      <div className="max-w-md w-full p-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md shadow-2xl space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#00d4ff]/10 border border-[#00d4ff]/30 text-[#00d4ff] flex items-center justify-center mx-auto">
          <Construction className="w-6 h-6 animate-pulse" />
        </div>

        <div className="space-y-1">
          <span className="px-2.5 py-0.5 rounded-full border border-amber-500/40 text-amber-400 bg-amber-500/10 text-[10px] font-mono font-bold uppercase tracking-wider">
            Building Mode • {category}
          </span>
          <h3 className="text-lg font-extrabold text-white">{title}</h3>
          <p className="text-xs text-gray-400 font-mono">React Template Component Registry Active</p>
        </div>

        <div className="p-3 rounded-xl bg-black/40 border border-white/5 text-left space-y-2 text-xs font-mono text-gray-300">
          <div className="flex items-center gap-2 text-[#00d4ff]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Registry Key Registered</span>
          </div>
          <div className="flex items-center gap-2 text-amber-400">
            <Clock className="w-4 h-4 shrink-0" />
            <span>Milestone Component Builder Pending</span>
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <Layout className="w-4 h-4 shrink-0" />
            <span>
              Viewport: {device} • Mode: {isPreview ? 'Card Preview' : 'Modal View'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Dynamically match files matching *Template.jsx in templates/ and *Demo.jsx in demos/
const templateModules = {
  ...import.meta.glob('./*Template.jsx'),
  ...import.meta.glob('../demos/*Demo.jsx'),
};

const TEMPLATE_KEY_MAP = {
  'hotel-booking': '../demos/DevgarhHouseDemo.jsx',
  'devgarh-house': '../demos/DevgarhHouseDemo.jsx',
  'kumo-retreat': '../demos/KumoRetreatDemo.jsx',
  'bunkhaus-09': '../demos/Bunkhaus09Demo.jsx',
  'deodar-ridge': '../demos/DeodarRidgeDemo.jsx',
  'bakery-restaurant': '../demos/MielAndCrumbDemo.jsx',
  'miel-and-crumb': '../demos/MielAndCrumbDemo.jsx',
  'noir-table': '../demos/NoirTableDemo.jsx',
  'tadka-rush': '../demos/TadkaRushDemo.jsx',
  'kora-studio': '../demos/KoraStudioDemo.jsx',
  'arena-x': '../demos/ArenaXDemo.jsx',
  'pulse-care': '../demos/PulseCareDemo.jsx',
  'mila-wav': '../demos/MilaWavDemo.jsx',
  'streetwear-drop': '../demos/KineticDropDemo.jsx',
  'kinetic-drop': '../demos/KineticDropDemo.jsx',
  'it-security': './ITSecurityTemplate.jsx',
  'printing-service': './PrintingServiceTemplate.jsx',
  'app-dev-saas': './AppDevSaaSTemplate.jsx',
  'ai-agency': './AIAgencyTemplate.jsx',
  'fashion-ecommerce': './FashionECommerceTemplate.jsx',
  'real-estate': './RealEstateTemplate.jsx',
  'tech-conference': './TechConferenceTemplate.jsx',
  'fitness-gym': './FitnessGymTemplate.jsx',
  'healthcare-clinic': '../demos/PulseCareDemo.jsx',
  'law-firm': './LawFirmTemplate.jsx',
  'architecture-studio': './ArchitectureStudioTemplate.jsx',
  'car-rental': './CarRentalTemplate.jsx',
  'creative-agency': './CreativeAgencyTemplate.jsx',
  'online-learning': './OnlineLearningTemplate.jsx',
  'logistics-express': './LogisticsExpressTemplate.jsx',
  'barber-salon': '../demos/KoraStudioDemo.jsx',
  'fintech-banking': './FintechBankingTemplate.jsx',
  'cleaning-services': './CleaningServicesTemplate.jsx',
  'photography-portfolio': './PhotographyPortfolioTemplate.jsx',
  'coworking-space': './CoworkingSpaceTemplate.jsx',

  // --- 15 Imported Pre-made Website Templates ---
  'oraxol-tech': './OraxolImportTemplate.jsx',
  '11-oraxol': './OraxolImportTemplate.jsx',
  'bakery-confectionery': './BakeryImportTemplate.jsx',
  '12-bakery': './BakeryImportTemplate.jsx',
  'classy-ads': './ClassyAdsImportTemplate.jsx',
  '13-classy-ads': './ClassyAdsImportTemplate.jsx',
  'echo-saas': './EchoImportTemplate.jsx',
  '14-echo': './EchoImportTemplate.jsx',
  'feliciano-restaurant': '../demos/NoirTableDemo.jsx',
  '15-feliciano': '../demos/NoirTableDemo.jsx',
  'foody-organic': './FoodyImportTemplate.jsx',
  '16-foody': './FoodyImportTemplate.jsx',
  'boutique-hotel': '../demos/KumoRetreatDemo.jsx',
  '17-hotel': '../demos/KumoRetreatDemo.jsx',
  'grand-luxury-hotel': './HotellImportTemplate.jsx',
  '18-hotell': './HotellImportTemplate.jsx',
  'labour-party-campaign': './LabourPartyImportTemplate.jsx',
  '19-labour-party': './LabourPartyImportTemplate.jsx',
  'five-star-luxury-hotel': './LuxaryHotelImportTemplate.jsx',
  '20-luxary-hotel': './LuxaryHotelImportTemplate.jsx',
  'magdesign-blog': './MagdesignImportTemplate.jsx',
  '21-magdesign': './MagdesignImportTemplate.jsx',
  'politics-advocacy': './PoliticsImportTemplate.jsx',
  '22-politics': './PoliticsImportTemplate.jsx',
  'rafting-adventure': '../demos/DeodarRidgeDemo.jsx',
  '23-rafting': '../demos/DeodarRidgeDemo.jsx',
  'rishikesh-wellness': './RishikeshImportTemplate.jsx',
  '24-rishikesh': './RishikeshImportTemplate.jsx',
  'suites-executive': './SuitesImportTemplate.jsx',
  '25-suites': './SuitesImportTemplate.jsx'
};

const lazyComponentsCache = {};

export function getTemplateComponent(templateId, metadata = {}) {
  const relPath = TEMPLATE_KEY_MAP[templateId];

  if (relPath && templateModules[relPath]) {
    if (!lazyComponentsCache[templateId]) {
      const LazyComp = lazy(templateModules[relPath]);
      lazyComponentsCache[templateId] = (props) => (
        <Suspense
          fallback={
            <TemplatePlaceholder
              title={metadata.title || templateId}
              category={metadata.categoryLabel || 'Loading'}
              {...props}
            />
          }
        >
          <LazyComp {...props} />
        </Suspense>
      );
    }
    return lazyComponentsCache[templateId];
  }

  return (props) => (
    <TemplatePlaceholder
      title={metadata.title || templateId}
      category={metadata.categoryLabel || 'Template'}
      {...props}
    />
  );
}

export const TemplateRegistry = {};

Object.keys(TEMPLATE_KEY_MAP).forEach((key) => {
  TemplateRegistry[key] = (props) => {
    const Component = getTemplateComponent(key);
    return <Component {...props} />;
  };
});

export default TemplateRegistry;
