import React, { useState, useEffect } from 'react';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import { X, Edit3, Trash2, Save, Tag, Grid } from 'lucide-react';

const ORIENTATION_GROUPS = [
  'Landscape',
  'Ultra-Wide',
  'Portrait',
  'Square',
  'Document / Cert',
  'Custom'
];

const PLATFORM_TAGS = [
  'YouTube',
  'Discord',
  'Instagram',
  'Google Form',
  'Gaming Community',
  'Twitch',
  'LinkedIn',
  'General',
  'Custom'
];

export function AssetEditModal() {
  const {
    isAssetEditModalOpen,
    setAssetEditModalOpen,
    assetToEdit,
    setAssetToEdit,
    updateAsset,
    deleteAsset
  } = usePortfolioStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [orientationGroup, setOrientationGroup] = useState('Landscape');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [platformTag, setPlatformTag] = useState('General');
  const [src, setSrc] = useState('');
  const [fit, setFit] = useState('contain');

  useEffect(() => {
    if (assetToEdit) {
      setTitle(assetToEdit.title || '');
      setDescription(assetToEdit.description || '');
      setOrientationGroup(assetToEdit.orientationGroup || 'Landscape');
      setAspectRatio(assetToEdit.aspectRatio || '16:9');
      setPlatformTag(assetToEdit.platformTag || 'General');
      setSrc(assetToEdit.src || assetToEdit.imgUrl || '');
      setFit(assetToEdit.fit || 'contain');
    }
  }, [assetToEdit]);

  if (!isAssetEditModalOpen || !assetToEdit) return null;

  const handleClose = () => {
    setAssetEditModalOpen(false);
    setAssetToEdit(null);
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateAsset(assetToEdit.id, {
      title,
      description,
      orientationGroup,
      aspectRatio,
      platformTag,
      src,
      imgUrl: src,
      fit
    });
    handleClose();
  };

  const handleDelete = () => {
    if (window.confirm(`Delete "${assetToEdit.title}" permanently?`)) {
      deleteAsset(assetToEdit.id);
      handleClose();
    }
  };

  return (
    <div
      id="asset-edit-modal"
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-2xl animate-in fade-in duration-200 overflow-y-auto"
    >
      <div className="relative w-full max-w-xl bg-[#0a0a1f] border border-[#7b00ff]/50 rounded-3xl p-6 sm:p-8 space-y-6 shadow-[0_0_50px_rgba(123,0,255,0.3)] my-8 text-left">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#7b00ff]/20 text-[#00d4ff] border border-[#7b00ff]/40 flex items-center justify-center">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white font-mono">Edit Asset Metadata</h3>
              <p className="text-xs text-gray-400 font-mono">ID: {assetToEdit.id}</p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 rounded-full bg-white/5 hover:bg-[#ff006e] text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSave} className="space-y-4">
          
          <div className="space-y-1">
            <label className="text-xs font-mono text-gray-300">Asset Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white font-sans text-sm focus:outline-none focus:border-[#7b00ff]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-mono text-gray-300">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white font-sans text-xs focus:outline-none focus:border-[#7b00ff]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-mono text-gray-300">Orientation Group</label>
              <select
                value={orientationGroup}
                onChange={(e) => setOrientationGroup(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#7b00ff]"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                {ORIENTATION_GROUPS.map((og) => (
                  <option key={og} value={og}>
                    {og}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono text-gray-300">Aspect Ratio</label>
              <input
                type="text"
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                placeholder="e.g. 4:1, 55:9, 16:9"
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#7b00ff]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-mono text-gray-300">Platform Tag</label>
              <select
                value={platformTag}
                onChange={(e) => setPlatformTag(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#7b00ff]"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                {PLATFORM_TAGS.map((pt) => (
                  <option key={pt} value={pt}>
                    {pt}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono text-gray-300">Object Fit Mode</label>
              <select
                value={fit}
                onChange={(e) => setFit(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#7b00ff]"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                <option value="contain">contain (No cropping)</option>
                <option value="cover">cover (Fill container)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-mono text-gray-300">Image Source URL</label>
            <input
              type="text"
              value={src}
              onChange={(e) => setSrc(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-[#7b00ff]"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-4 flex items-center justify-between gap-4 border-t border-white/10">
            <button
              type="button"
              onClick={handleDelete}
              className="px-4 py-2.5 rounded-xl bg-[#ff006e]/20 hover:bg-[#ff006e] text-[#ff006e] hover:text-white border border-[#ff006e]/40 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Asset</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-mono transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00d4ff] to-[#7b00ff] text-black font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
}
