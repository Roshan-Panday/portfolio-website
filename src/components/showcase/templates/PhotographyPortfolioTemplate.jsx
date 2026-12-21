import React, { useState, useMemo } from 'react';
import {
  Camera,
  Grid,
  Columns,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Info,
  Calendar,
  MapPin,
  Sliders,
  Check,
  Send,
  Sparkles,
  Aperture,
  Film,
  Zap,
  Mail,
  Award,
  BookOpen
} from 'lucide-react';

const handleImageError = (e, fallbackSrc) => {
  e.target.onerror = null;
  e.target.src =
    fallbackSrc ||
    'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&q=80&auto=format&fit=crop';
};

const PHOTOS = [
  {
    id: 'ph1',
    title: 'Icelandic Fjords at Twilight',
    category: 'Landscape',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&q=80&auto=format&fit=crop',
    location: 'Vík, Iceland',
    exif: {
      camera: 'Hasselblad H6D-100c',
      lens: 'Hasselblad HC 24mm f/4.8',
      aperture: 'f/11',
      shutter: '1/4s',
      iso: '64',
      focalLength: '24mm'
    },
    description: 'Long-exposure study of glacial runoff meeting black basalt sands under low twilight luminance.'
  },
  {
    id: 'ph2',
    title: 'Monochrome Editorial Study IX',
    category: 'Black & White',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1200&q=80&auto=format&fit=crop',
    location: 'Paris, France',
    exif: {
      camera: 'Leica M11 Monochrom',
      lens: 'Leica Summilux-M 50mm f/1.4 ASPH',
      aperture: 'f/1.4',
      shutter: '1/500s',
      iso: '200',
      focalLength: '50mm'
    },
    description: 'High-contrast monochrome portrait highlighting natural directional shadow interplay.'
  },
  {
    id: 'ph3',
    title: 'Tokyo Cyberpunk Grid',
    category: 'Architecture',
    image: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=1200&q=80&auto=format&fit=crop',
    location: 'Shinjuku, Tokyo',
    exif: {
      camera: 'Sony Alpha A7R V',
      lens: 'Sony FE 16-35mm f/2.8 GM II',
      aperture: 'f/4.0',
      shutter: '1/60s',
      iso: '800',
      focalLength: '28mm'
    },
    description: 'Neon reflections and vertical geometric repetition in Shibuya dense urban core.'
  },
  {
    id: 'ph4',
    title: 'Vogue Haute Couture Autumn',
    category: 'Editorial',
    image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1200&q=80&auto=format&fit=crop',
    location: 'Milan Studio 4',
    exif: {
      camera: 'Canon EOS R3',
      lens: 'Canon RF 85mm f/1.2L USM DS',
      aperture: 'f/1.2',
      shutter: '1/1000s',
      iso: '100',
      focalLength: '85mm'
    },
    description: 'Editorial cover shoot for Vogue Italia showcasing sculptural silk draping.'
  },
  {
    id: 'ph5',
    title: 'Mist Over Coastal Pacific',
    category: 'Landscape',
    image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1200&q=80&auto=format&fit=crop',
    location: 'Big Sur, California',
    exif: {
      camera: 'Fujifilm GFX 100 II',
      lens: 'Fujinon GF 32-64mm f/4 R LM',
      aperture: 'f/8.0',
      shutter: '1/15s',
      iso: '100',
      focalLength: '45mm'
    },
    description: 'Atmospheric marine fog rolling over dramatic coastal sea stacks.'
  },
  {
    id: 'ph6',
    title: 'Minimalist Modernist Structure',
    category: 'Architecture',
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1200&q=80&auto=format&fit=crop',
    location: 'Rotterdam, Netherlands',
    exif: {
      camera: 'Phase One IQ4 150MP',
      lens: 'Rodenstock HR Digaron-S 23mm f/5.6',
      aperture: 'f/11',
      shutter: '1/125s',
      iso: '50',
      focalLength: '23mm'
    },
    description: 'Architectural elevation study exploring shadows cast on raw concrete geometry.'
  }
];

export default function PhotographyPortfolioTemplate({ onClose }) {
  const [layoutMode, setLayoutMode] = useState('masonry'); // 'masonry' | 'grid' | 'carousel'
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [showExif, setShowExif] = useState(true);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingSubmitted, setBookingSubmitted] = useState(false);

  const [bookingData, setBookingData] = useState({
    name: '',
    email: '',
    sessionType: 'Editorial Campaign',
    date: '',
    location: '',
    notes: ''
  });

  const categories = ['All', 'Editorial', 'Landscape', 'Architecture', 'Black & White'];

  const filteredPhotos = useMemo(() => {
    if (activeCategory === 'All') return PHOTOS;
    return PHOTOS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const handleNextCarousel = () => {
    setCarouselIndex((prev) => (prev + 1) % filteredPhotos.length);
  };

  const handlePrevCarousel = () => {
    setCarouselIndex((prev) => (prev - 1 + filteredPhotos.length) % filteredPhotos.length);
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    setBookingSubmitted(true);
    setTimeout(() => {
      setBookingSubmitted(false);
      setIsBookingOpen(false);
      setBookingData({
        name: '',
        email: '',
        sessionType: 'Editorial Campaign',
        date: '',
        location: '',
        notes: ''
      });
    }, 2500);
  };

  return (
    <div
      className="min-h-screen font-sans text-slate-100 bg-[#050505] selection:bg-white/20 selection:text-white"
      style={{
        backgroundColor: 'var(--bg, #050505)',
        color: 'var(--text, #f1f5f9)'
      }}
    >
      {/* Top Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#050505]/90 border-b border-white/10 px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border border-white/20 bg-white/5 flex items-center justify-center text-white">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-widest uppercase text-white font-mono">
              LUMEN <span className="font-light text-slate-400">FINE ART</span>
            </span>
            <p className="text-[10px] text-slate-500 font-mono tracking-widest">EDITORIAL & ARCHITECTURAL PHOTOGRAPHY</p>
          </div>
        </div>

        {/* Layout Switcher & Navigation Controls */}
        <div className="hidden md:flex items-center gap-6">
          {/* Layout Mode Buttons */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10 text-xs font-mono">
            <button
              onClick={() => setLayoutMode('masonry')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                layoutMode === 'masonry' ? 'bg-white text-black font-bold' : 'text-slate-400 hover:text-white'
              }`}
              title="Masonry Layout View"
            >
              <Columns className="w-3.5 h-3.5" />
              <span>MASONRY</span>
            </button>
            <button
              onClick={() => setLayoutMode('grid')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                layoutMode === 'grid' ? 'bg-white text-black font-bold' : 'text-slate-400 hover:text-white'
              }`}
              title="Clean Uniform Grid View"
            >
              <Grid className="w-3.5 h-3.5" />
              <span>GRID</span>
            </button>
            <button
              onClick={() => setLayoutMode('carousel')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                layoutMode === 'carousel' ? 'bg-white text-black font-bold' : 'text-slate-400 hover:text-white'
              }`}
              title="Fullscreen Carousel View"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>CAROUSEL</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsBookingOpen(true)}
            className="px-4 py-2 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-slate-200 transition-all flex items-center gap-2"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>BOOK SESSION</span>
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl border border-white/10 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              title="Close Showcase"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Hero Header */}
      <section className="py-16 px-4 md:px-8 max-w-7xl mx-auto space-y-6 text-center">
        <span className="text-xs font-mono text-slate-400 tracking-widest uppercase">FINE ART & EDITORIAL VISUAL ARCHIVE</span>
        <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight text-white uppercase">
          LIGHT, TIME & <span className="text-slate-500">ATMOSPHERE</span>
        </h1>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider transition-all ${
                activeCategory === cat
                  ? 'bg-white text-black font-bold shadow-lg'
                  : 'bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Main Visual Showcase Container */}
      <section className="px-4 md:px-8 pb-20 max-w-7xl mx-auto">
        {/* VIEW 1: MASONRY GRID */}
        {layoutMode === 'masonry' && (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {filteredPhotos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => setLightboxPhoto(photo)}
                className="group relative cursor-pointer break-inside-avoid rounded-2xl overflow-hidden bg-slate-900 border border-white/10 hover:border-white/40 transition-all duration-300"
              >
                <img
                  src={photo.image}
                  alt={photo.title}
                  onError={(e) => handleImageError(e)}
                  className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-end space-y-2">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">{photo.category} • {photo.location}</span>
                  <h3 className="text-xl font-bold text-white">{photo.title}</h3>
                  <div className="flex items-center gap-3 text-[10px] font-mono text-slate-300 pt-2 border-t border-white/20">
                    <span>{photo.exif.camera}</span>
                    <span>{photo.exif.aperture}</span>
                    <span>{photo.exif.shutter}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* VIEW 2: UNIFORM GRID */}
        {layoutMode === 'grid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPhotos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => setLightboxPhoto(photo)}
                className="group cursor-pointer rounded-2xl overflow-hidden bg-slate-900 border border-white/10 hover:border-white/40 transition-all duration-300 flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={photo.image}
                    alt={photo.title}
                    onError={(e) => handleImageError(e)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 bg-[#0a0a0c] space-y-2">
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>{photo.category}</span>
                    <span>{photo.location}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white group-hover:text-slate-300">{photo.title}</h3>
                  <p className="text-xs text-slate-500 font-mono flex items-center gap-2">
                    <Aperture className="w-3.5 h-3.5 text-slate-400" />
                    {photo.exif.camera} ({photo.exif.aperture})
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* VIEW 3: FULLSCREEN CAROUSEL */}
        {layoutMode === 'carousel' && filteredPhotos.length > 0 && (
          <div className="relative max-w-5xl mx-auto rounded-3xl overflow-hidden bg-black border border-white/20 aspect-[16/10] shadow-2xl flex items-center justify-center">
            <img
              src={filteredPhotos[carouselIndex].image}
              alt={filteredPhotos[carouselIndex].title}
              onError={(e) => handleImageError(e)}
              className="w-full h-full object-cover"
            />

            {/* Prev/Next Overlay Buttons */}
            <button
              onClick={handlePrevCarousel}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white hover:bg-white hover:text-black transition-all"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={handleNextCarousel}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white hover:bg-white hover:text-black transition-all"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Slide Info Overlay */}
            <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col md:flex-row items-end justify-between gap-4">
              <div>
                <span className="text-xs font-mono text-slate-400 uppercase">
                  SLIDE {carouselIndex + 1} OF {filteredPhotos.length} • {filteredPhotos[carouselIndex].category}
                </span>
                <h3 className="text-2xl font-bold text-white">{filteredPhotos[carouselIndex].title}</h3>
                <p className="text-xs text-slate-400 font-mono flex items-center gap-2 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-white" />
                  {filteredPhotos[carouselIndex].location}
                </p>
              </div>

              <button
                onClick={() => setLightboxPhoto(filteredPhotos[carouselIndex])}
                className="px-4 py-2 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-slate-200 transition-all flex items-center gap-2"
              >
                <Info className="w-4 h-4" />
                <span>EXIF METADATA</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Press & Publication Endorsements Ticker */}
      <section className="py-12 bg-white/5 border-y border-white/10 text-center font-mono text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 space-y-4">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest">PUBLISHED & FEATURED IN</span>
          <div className="flex flex-wrap justify-center items-center gap-8 text-white font-extrabold tracking-widest uppercase text-base md:text-xl">
            <span>VOGUE ITALIA</span>
            <span>ARCHITECTURAL DIGEST</span>
            <span>GQ INTERNATIONAL</span>
            <span>WALLPAPER*</span>
            <span>LEICA GALLERY</span>
          </div>
        </div>
      </section>

      {/* Lightbox Modal with EXIF Overlay */}
      {lightboxPhoto && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 md:p-8 overflow-y-auto">
          <div className="relative w-full max-w-6xl rounded-3xl bg-[#0a0a0c] border border-white/20 overflow-hidden shadow-2xl space-y-0 my-auto">
            {/* Lightbox Bar */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase">{lightboxPhoto.category} • {lightboxPhoto.location}</span>
                <h3 className="text-lg font-bold text-white">{lightboxPhoto.title}</h3>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowExif(!showExif)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition-all flex items-center gap-1.5 ${
                    showExif ? 'bg-white text-black border-white font-bold' : 'border-white/20 text-slate-400 hover:text-white'
                  }`}
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>{showExif ? 'HIDE EXIF' : 'SHOW EXIF'}</span>
                </button>

                <button
                  onClick={() => setLightboxPhoto(null)}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content Body */}
            <div className="grid grid-cols-1 lg:grid-cols-3">
              {/* Photo Display */}
              <div className={`p-6 flex items-center justify-center bg-black ${showExif ? 'lg:col-span-2 border-r border-white/10' : 'lg:col-span-3'}`}>
                <img
                  src={lightboxPhoto.image}
                  alt={lightboxPhoto.title}
                  onError={(e) => handleImageError(e)}
                  className="max-h-[70vh] w-auto object-contain rounded-xl shadow-2xl"
                />
              </div>

              {/* EXIF Metadata Sidebar */}
              {showExif && (
                <div className="p-6 bg-[#0a0a0c] space-y-6 flex flex-col justify-between">
                  <div className="space-y-4">
                    <h4 className="text-xs font-mono uppercase text-slate-400 tracking-widest flex items-center gap-2">
                      <Camera className="w-4 h-4 text-white" />
                      TECHNICAL EXIF DATA
                    </h4>

                    <p className="text-xs text-slate-300 font-light leading-relaxed">
                      {lightboxPhoto.description}
                    </p>

                    <div className="space-y-3 pt-4 border-t border-white/10 text-xs font-mono">
                      <div className="flex justify-between py-1 text-slate-400 border-b border-white/5">
                        <span>CAMERA BODY:</span>
                        <span className="text-white font-bold">{lightboxPhoto.exif.camera}</span>
                      </div>
                      <div className="flex justify-between py-1 text-slate-400 border-b border-white/5">
                        <span>LENS MODEL:</span>
                        <span className="text-white font-bold">{lightboxPhoto.exif.lens}</span>
                      </div>
                      <div className="flex justify-between py-1 text-slate-400 border-b border-white/5">
                        <span>APERTURE:</span>
                        <span className="text-white font-bold">{lightboxPhoto.exif.aperture}</span>
                      </div>
                      <div className="flex justify-between py-1 text-slate-400 border-b border-white/5">
                        <span>SHUTTER SPEED:</span>
                        <span className="text-white font-bold">{lightboxPhoto.exif.shutter}</span>
                      </div>
                      <div className="flex justify-between py-1 text-slate-400 border-b border-white/5">
                        <span>ISO SPEED:</span>
                        <span className="text-white font-bold">{lightboxPhoto.exif.iso}</span>
                      </div>
                      <div className="flex justify-between py-1 text-slate-400 border-b border-white/5">
                        <span>FOCAL LENGTH:</span>
                        <span className="text-white font-bold">{lightboxPhoto.exif.focalLength}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setLightboxPhoto(null);
                      setIsBookingOpen(true);
                    }}
                    className="w-full py-3 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    <span>INQUIRE ABOUT FINE ART PRINTS</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Booking Form Modal */}
      {isBookingOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl bg-[#0a0a0c] border border-white/20 overflow-hidden shadow-2xl p-6 md:p-8 space-y-6 my-auto">
            <button
              onClick={() => setIsBookingOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {bookingSubmitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-white/20 border border-white text-white flex items-center justify-center mx-auto animate-bounce">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-white uppercase">BOOKING INQUIRY RECEIVED</h3>
                <p className="text-xs text-slate-400 font-mono max-w-md mx-auto">
                  Thank you. Our studio representative will contact you directly to confirm availability and schedule a consultation.
                </p>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div>
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">COMMISSION A SHOOT</span>
                  <h3 className="text-2xl font-extrabold text-white mt-1">BOOKING & INQUIRY FORM</h3>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">NAME</label>
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={bookingData.name}
                    onChange={(e) => setBookingData({ ...bookingData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">EMAIL ADDRESS</label>
                  <input
                    type="email"
                    required
                    placeholder="email@domain.com"
                    value={bookingData.email}
                    onChange={(e) => setBookingData({ ...bookingData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-white font-mono"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">SESSION TYPE</label>
                    <select
                      value={bookingData.sessionType}
                      onChange={(e) => setBookingData({ ...bookingData, sessionType: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-white font-mono"
                    >
                      <option value="Editorial Campaign" className="bg-black">Editorial Campaign</option>
                      <option value="Architectural Shoot" className="bg-black">Architectural Shoot</option>
                      <option value="Landscape Licensing" className="bg-black">Landscape Licensing</option>
                      <option value="Fine Art Print Order" className="bg-black">Fine Art Print Order</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">PREFERRED DATE</label>
                    <input
                      type="date"
                      required
                      value={bookingData.date}
                      onChange={(e) => setBookingData({ ...bookingData, date: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">LOCATION / BRIEF NOTES</label>
                  <textarea
                    rows={3}
                    placeholder="Specify city, venue, or project details..."
                    value={bookingData.notes}
                    onChange={(e) => setBookingData({ ...bookingData, notes: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-white font-mono"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-slate-200 transition-all flex items-center justify-center gap-2 shadow-xl"
                >
                  <Send className="w-4 h-4" />
                  <span>TRANSMIT INQUIRY</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black py-12 px-4 md:px-8 text-xs font-mono text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1">
            <span className="text-sm font-bold text-white uppercase tracking-widest">LUMEN FINE ART PHOTO</span>
            <p className="text-[11px] text-slate-500">All photographs protected by international copyright laws.</p>
          </div>

          <div className="flex items-center gap-6 text-[11px] text-slate-400">
            <span>PARIS</span>
            <span>MILAN</span>
            <span>TOKYO</span>
            <span>NEW YORK</span>
          </div>

          <div className="text-[10px] text-slate-600">
            © 2026 LUMEN STUDIO. ALL RIGHTS RESERVED.
          </div>
        </div>
      </footer>
    </div>
  );
}
