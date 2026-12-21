import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserCheck, RefreshCw, Copy, Check, Search, Database, Mail, Phone, MapPin, Calendar, Briefcase } from 'lucide-react';
import DemoOverlayFrame from './DemoOverlayFrame';

const FIRST_NAMES = ['Alex', 'Priya', 'Kenji', 'Elena', 'Marcus', 'Sophia', 'Liam', 'Aarav', 'Mei', 'Carlos', 'Zoe', 'Viktor', 'Amara', 'Mateo', 'Fatima', 'Yuki', 'Gabriel', 'Nia', 'Siddharth', 'Freja'];
const LAST_NAMES = ['Rivera', 'Sharma', 'Sato', 'Rostova', 'Vance', 'Chen', 'Patel', 'Lindqvist', 'Nakamura', 'Gomez', 'Novak', 'Dubois', 'Kowalski', 'Kaur', 'Kim', 'Santos', "O'Connor", 'Zhang', 'Mehta', 'Larsson'];
const DOMAINS = ['techflow.dev', 'nexus.io', 'cyberpulse.net', 'ignite.design', 'quantum.ai', 'cloudscale.org', 'synthwave.io'];
const LOCATIONS = ['San Francisco / USA', 'Bengaluru / India', 'Tokyo / Japan', 'Berlin / Germany', 'London / UK', 'Toronto / Canada', 'Stockholm / Sweden', 'Singapore / Singapore', 'Sydney / Australia', 'Amsterdam / Netherlands'];
const JOB_TITLES = ['Lead Frontend Architect', 'AI Research Engineer', 'Full Stack Developer', 'UX Design Systems Specialist', 'DevOps & Cloud Engineer', 'Product Strategist', 'Security Specialist', 'Mobile App Engineer'];
const AVATARS = ['👩‍💻', '👨‍💻', '🦊', '🚀', '🧙‍♂️', '🔬', '🤖', '👑', '⚡', '🎨'];

const generateBatch = (count) => {
  const list = [];
  for (let i = 0; i < count; i++) {
    const fn = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    const ln = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
    const domain = DOMAINS[Math.floor(Math.random() * DOMAINS.length)];
    const email = `${fn.toLowerCase()}.${ln.toLowerCase()}@${domain}`;
    const area = Math.floor(100 + Math.random() * 900);
    const num = Math.floor(1000 + Math.random() * 9000);
    const phone = `+1 (${area}) 555-${num}`;
    const location = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
    const year = 1988 + Math.floor(Math.random() * 15);
    const month = String(Math.floor(1 + Math.random() * 12)).padStart(2, '0');
    const day = String(Math.floor(1 + Math.random() * 28)).padStart(2, '0');
    const dob = `${year}-${month}-${day}`;
    const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    const jobTitle = JOB_TITLES[Math.floor(Math.random() * JOB_TITLES.length)];

    list.push({
      id: `id_${Date.now()}_${i}`,
      name: `${fn} ${ln}`,
      email,
      phone,
      location,
      dob,
      avatar,
      jobTitle
    });
  }
  return list;
};

export const FakeDataDemo = ({ isOpen, onClose }) => {
  const [batchSize, setBatchSize] = useState(10);
  const [identities, setIdentities] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  useEffect(() => {
    if (isOpen && identities.length === 0) {
      setIdentities(generateBatch(batchSize));
    }
  }, [isOpen]);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleGenerateNewBatch = () => {
    setIdentities(generateBatch(batchSize));
    triggerToast(`Generated ${batchSize} new fake identities!`);
  };

  const handleCopyCardInfo = (card) => {
    const infoText = `Name: ${card.name}\nEmail: ${card.email}\nPhone: ${card.phone}\nLocation: ${card.location}\nDOB: ${card.dob}\nJob: ${card.jobTitle}`;
    navigator.clipboard.writeText(infoText);
    setCopiedId(card.id);
    triggerToast(`Copied info for ${card.name}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyCardJson = (card) => {
    const jsonStr = JSON.stringify(card, null, 2);
    navigator.clipboard.writeText(jsonStr);
    setCopiedId(card.id);
    triggerToast(`Copied JSON for ${card.name}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredIdentities = identities.filter(card => {
    const q = searchQuery.toLowerCase();
    return (
      card.name.toLowerCase().includes(q) ||
      card.email.toLowerCase().includes(q) ||
      card.location.toLowerCase().includes(q) ||
      card.jobTitle.toLowerCase().includes(q)
    );
  });

  return (
    <DemoOverlayFrame
      isOpen={isOpen}
      onClose={onClose}
      title="Fake Identity Generator"
      subtitle="Realistic batch data simulator producing up to 20 identity cards per batch"
      icon={UserCheck}
      badge="DATA GENERATOR"
      maxWidth="max-w-6xl"
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-cyan-500 text-black font-bold text-xs shadow-lg flex items-center gap-2 border border-cyan-300"
          >
            <Check className="w-4 h-4" />
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-6">
        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
          {/* Batch Size Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 font-mono">Batch Size:</span>
            <div className="flex gap-1">
              {[5, 10, 15, 20].map(size => (
                <button
                  key={size}
                  onClick={() => {
                    setBatchSize(size);
                    setIdentities(generateBatch(size));
                  }}
                  className={`px-3 py-1 text-xs rounded-xl font-bold font-mono border transition-all ${
                    batchSize === size
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                      : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Search Filter Input */}
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search name, job, email..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerateNewBatch}
            className="py-2 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-xs flex items-center gap-2 shadow-lg hover:brightness-110 transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Generate New Batch
          </button>
        </div>

        {/* Identity Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-1 custom-scrollbar">
          {filteredIdentities.map(card => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 rounded-2xl bg-black/40 border border-white/10 hover:border-cyan-400/40 space-y-3 relative group transition-all"
            >
              {/* Card Header: Avatar & Name */}
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-2xl shrink-0 shadow-inner">
                  {card.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-white truncate">{card.name}</h4>
                  <p className="text-xs text-cyan-400 font-medium truncate flex items-center gap-1">
                    <Briefcase className="w-3 h-3 shrink-0" /> {card.jobTitle}
                  </p>
                </div>
              </div>

              {/* Card Fields */}
              <div className="space-y-1.5 text-xs text-gray-300 pt-1 border-t border-white/5 font-mono">
                <div className="flex items-center gap-2 truncate">
                  <Mail className="w-3 h-3 text-purple-400 shrink-0" />
                  <span className="truncate">{card.email}</span>
                </div>
                <div className="flex items-center gap-2 truncate">
                  <Phone className="w-3 h-3 text-purple-400 shrink-0" />
                  <span>{card.phone}</span>
                </div>
                <div className="flex items-center gap-2 truncate">
                  <MapPin className="w-3 h-3 text-purple-400 shrink-0" />
                  <span className="truncate">{card.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-3 h-3 text-purple-400 shrink-0" />
                  <span>DOB: {card.dob}</span>
                </div>
              </div>

              {/* Card Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
                <button
                  onClick={() => handleCopyCardInfo(card)}
                  className="py-1.5 px-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white text-[11px] font-semibold flex items-center justify-center gap-1 transition-all"
                >
                  {copiedId === card.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  Copy Info
                </button>
                <button
                  onClick={() => handleCopyCardJson(card)}
                  className="py-1.5 px-2 rounded-lg bg-cyan-500/10 border border-cyan-400/20 text-cyan-300 hover:bg-cyan-500/20 text-[11px] font-semibold flex items-center justify-center gap-1 transition-all"
                >
                  <Database className="w-3 h-3" /> Copy JSON
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </DemoOverlayFrame>
  );
};

export default FakeDataDemo;
