import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { resolveAssetUrl } from '../utils/resolveAssetUrl';

export function DynamicPageRenderer() {
  const { slug } = useParams();
  const { data } = usePortfolioStore();

  const dynamicPages = data?.dynamicPages || [];
  const pageData = dynamicPages.find(p => p.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!pageData) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24 text-center px-4">
        <div>
          <h1 className="text-6xl font-bold text-white mb-4">404</h1>
          <p className="text-gray-400">Page "{slug}" not found in CMS.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-10 text-center">
          {pageData.title}
        </h1>

        <div className="space-y-12">
          {pageData.sections?.map((section, idx) => (
            <div key={section.id || idx} className="bg-[#0a0a1a] border border-[#00d4ff]/20 rounded-2xl p-6 md:p-10 shadow-[0_0_30px_rgba(0,212,255,0.05)]">
              {section.type === 'hero' && (
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-[#00d4ff] mb-4">{section.title}</h2>
                  {section.subtitle && <p className="text-xl text-gray-300">{section.subtitle}</p>}
                </div>
              )}
              {section.type === 'text' && (
                <div className="prose prose-invert max-w-none text-gray-300">
                  <p className="whitespace-pre-wrap">{section.content}</p>
                </div>
              )}
              {section.type === 'thumbnailGrid' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
                  {section.items?.map((item, i) => (
                    <div key={i} className="aspect-video bg-black/50 rounded-xl border border-white/10 overflow-hidden relative group">
                      {item.img ? (
                        <img src={resolveAssetUrl(item.img)} alt={item.title} loading="lazy" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                      ) : (
                        <div className="flex items-center justify-center h-full text-gray-500">No Image</div>
                      )}
                      {item.title && (
                        <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black to-transparent">
                          <p className="text-sm font-semibold">{item.title}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default DynamicPageRenderer;
