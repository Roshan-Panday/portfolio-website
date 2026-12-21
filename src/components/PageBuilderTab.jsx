import React, { useState, useEffect } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { Plus, Trash2, Save, FileText } from 'lucide-react';

export function PageBuilderTab() {
  const { data, updateDynamicPages } = usePortfolioStore();
  const [pages, setPages] = useState([]);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (data?.dynamicPages) {
      setPages(JSON.parse(JSON.stringify(data.dynamicPages)));
    }
  }, [data?.dynamicPages]);

  const handleAddPage = () => {
    setPages([
      ...pages,
      {
        id: `page-${Date.now()}`,
        slug: 'new-page',
        title: 'New Page',
        sections: []
      }
    ]);
  };

  const handlePageChange = (index, field, value) => {
    const updated = [...pages];
    updated[index][field] = value;
    setPages(updated);
  };

  const handleDeletePage = (index) => {
    const updated = [...pages];
    updated.splice(index, 1);
    setPages(updated);
  };

  const handleAddSection = (pageIndex, type) => {
    const updated = [...pages];
    const newSection = { id: `sec-${Date.now()}`, type };
    if (type === 'hero') {
      newSection.title = 'New Hero Section';
      newSection.subtitle = 'Description here';
    } else if (type === 'text') {
      newSection.content = 'Add your text content here.';
    } else if (type === 'thumbnailGrid') {
      newSection.items = [{ title: 'Item 1', img: '' }];
    }
    updated[pageIndex].sections.push(newSection);
    setPages(updated);
  };

  const handleSectionChange = (pageIndex, secIndex, field, value) => {
    const updated = [...pages];
    updated[pageIndex].sections[secIndex][field] = value;
    setPages(updated);
  };

  const handleDeleteSection = (pageIndex, secIndex) => {
    const updated = [...pages];
    updated[pageIndex].sections.splice(secIndex, 1);
    setPages(updated);
  };

  const handleSave = () => {
    updateDynamicPages(pages);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-white font-mono uppercase">Dynamic Page Builder</h4>
        <button
          onClick={handleAddPage}
          className="px-3 py-1.5 rounded-lg bg-[#00ff88]/20 text-[#00ff88] border border-[#00ff88]/40 hover:bg-[#00ff88]/30 transition-colors flex items-center gap-1 text-xs"
        >
          <Plus className="w-3 h-3" /> Add Page
        </button>
      </div>

      <div className="space-y-8">
        {pages.map((page, pIdx) => (
          <div key={page.id} className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-4">
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1 space-y-3">
                <div>
                  <label className="text-xs font-mono text-gray-400 block mb-1">Page Title</label>
                  <input
                    type="text"
                    value={page.title}
                    onChange={(e) => handlePageChange(pIdx, 'title', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white text-sm focus:border-[#7b00ff] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-mono text-gray-400 block mb-1">URL Slug (/p/slug)</label>
                  <input
                    type="text"
                    value={page.slug}
                    onChange={(e) => handlePageChange(pIdx, 'slug', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white text-sm focus:border-[#7b00ff] focus:outline-none"
                  />
                </div>
              </div>
              <button
                onClick={() => handleDeletePage(pIdx)}
                className="p-2 text-[#ff006e] hover:bg-[#ff006e]/10 rounded-lg transition-colors"
                title="Delete Page"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="pt-4 border-t border-white/10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-gray-300 uppercase">Sections</span>
                <div className="flex gap-2">
                  <button onClick={() => handleAddSection(pIdx, 'hero')} className="text-xs px-2 py-1 bg-white/10 rounded hover:bg-white/20 transition">Add Hero</button>
                  <button onClick={() => handleAddSection(pIdx, 'text')} className="text-xs px-2 py-1 bg-white/10 rounded hover:bg-white/20 transition">Add Text</button>
                  <button onClick={() => handleAddSection(pIdx, 'thumbnailGrid')} className="text-xs px-2 py-1 bg-white/10 rounded hover:bg-white/20 transition">Add Grid</button>
                </div>
              </div>

              <div className="space-y-4">
                {page.sections.map((sec, sIdx) => (
                  <div key={sec.id} className="p-3 bg-black/40 rounded-lg border border-white/5 flex gap-3 relative">
                    <button onClick={() => handleDeleteSection(pIdx, sIdx)} className="absolute top-2 right-2 text-gray-500 hover:text-[#ff006e]">
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <div className="flex-1 space-y-2">
                      <span className="text-xs font-mono text-[#00d4ff] uppercase">{sec.type} Section</span>
                      
                      {sec.type === 'hero' && (
                        <>
                          <input type="text" placeholder="Title" value={sec.title} onChange={(e) => handleSectionChange(pIdx, sIdx, 'title', e.target.value)} className="w-full px-2 py-1.5 text-xs bg-white/5 border border-white/10 rounded text-white" />
                          <input type="text" placeholder="Subtitle" value={sec.subtitle} onChange={(e) => handleSectionChange(pIdx, sIdx, 'subtitle', e.target.value)} className="w-full px-2 py-1.5 text-xs bg-white/5 border border-white/10 rounded text-white" />
                        </>
                      )}
                      {sec.type === 'text' && (
                        <textarea placeholder="Content..." value={sec.content} onChange={(e) => handleSectionChange(pIdx, sIdx, 'content', e.target.value)} className="w-full px-2 py-1.5 text-xs bg-white/5 border border-white/10 rounded text-white min-h-[60px]" />
                      )}
                      {sec.type === 'thumbnailGrid' && (
                        <div className="text-xs text-gray-400">Grid Configuration: JSON editing is recommended for complex grids via data file.</div>
                      )}
                    </div>
                  </div>
                ))}
                {page.sections.length === 0 && <p className="text-xs text-gray-500 italic">No sections added yet.</p>}
              </div>
            </div>
          </div>
        ))}
        {pages.length === 0 && <div className="text-sm text-gray-400 p-8 text-center bg-white/5 rounded-xl border border-white/10">No dynamic pages yet. Click "Add Page" to create one.</div>}
      </div>

      <button
        onClick={handleSave}
        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00d4ff] to-[#7b00ff] text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:opacity-95 transition-opacity mt-4"
      >
        <Save className="w-4 h-4" />
        <span>Save Pages Configuration</span>
      </button>

      {saveSuccess && (
        <div className="mt-4 p-3 bg-[#00ff88]/20 border border-[#00ff88]/40 rounded-xl flex items-center gap-2 text-[#00ff88]">
          <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse" />
          <span className="text-xs font-mono">Changes saved locally to store.</span>
        </div>
      )}
    </div>
  );
}
