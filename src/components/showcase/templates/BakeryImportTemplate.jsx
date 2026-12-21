import React from 'react';
import { resolveAssetUrl } from '../../../utils/resolveAssetUrl';

export function BakeryImportTemplate({ isPreview = false, device = 'desktop' }) {
  const iframeSrc = resolveAssetUrl('demos/12-bakery/index.html');

  return (
    <div className="w-full h-full relative bg-[#0a0e1a] overflow-hidden flex flex-col">
      <iframe
        src={iframeSrc}
        title="BAKERY POINT"
        className="w-full h-full border-0"
        sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-downloads"
        loading={isPreview ? 'lazy' : 'eager'}
      />
    </div>
  );
}

export default BakeryImportTemplate;
