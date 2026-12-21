import React from 'react';
import { resolveAssetUrl } from '../../../utils/resolveAssetUrl';

export function MagdesignImportTemplate({ isPreview = false, device = 'desktop' }) {
  const iframeSrc = resolveAssetUrl('demos/21-magdesign/index.html');

  return (
    <div className="w-full h-full relative bg-[#0a0e1a] overflow-hidden flex flex-col">
      <iframe
        src={iframeSrc}
        title="MAGDESIGN MAGAZINE"
        className="w-full h-full border-0"
        sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-downloads"
        loading={isPreview ? 'lazy' : 'eager'}
      />
    </div>
  );
}

export default MagdesignImportTemplate;
