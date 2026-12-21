import React, { useState, useMemo } from 'react';
import {
  Building,
  Layers,
  Grid,
  Filter,
  X,
  Check,
  Calendar,
  MapPin,
  Sliders,
  ArrowRight,
  Award,
  Compass,
  Ruler,
  Maximize2,
  ChevronRight,
  Info,
  Phone,
  Mail,
  FileText,
  Eye,
  Sparkles
} from 'lucide-react';

const handleImageError = (e, fallbackSrc) => {
  e.target.onerror = null;
  e.target.src =
    fallbackSrc ||
    'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&q=80&auto=format&fit=crop';
};

const PROJECTS_DATA = [
  {
    id: 'p1',
    title: 'Monolith Alpine Villa',
    category: 'Residential',
    location: 'Engadin, Switzerland',
    year: '2025',
    area: '1,250 sq.m',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80&auto=format&fit=crop',
    blueprintImage: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=1200&q=80&auto=format&fit=crop',
    materials: ['Exposed Board-Formed Concrete', 'Blackened Steel Frame', 'Local Slate Stone', 'Triple-Glazed Low-E Glass'],
    description: 'A monolithic concrete residence embedded into the Alpine topography, balancing thermal mass efficiency with cantilevered visual openness toward mountain peaks.',
    architect: 'Marcus Vance & Elena Rostova',
    budget: '$4.8M'
  },
  {
    id: 'p2',
    title: 'Lumina Minimalist Loft',
    category: 'Residential',
    location: 'Kyoto, Japan',
    year: '2024',
    area: '420 sq.m',
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80&auto=format&fit=crop',
    blueprintImage: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=1200&q=80&auto=format&fit=crop',
    materials: ['Sustainably Harvested Cedar', 'Polished Terrazzo Flooring', 'Shoji Paper Screen Partitions', 'Acoustic Clay Plaster'],
    description: 'Harmonizing traditional Japanese timber joinery with contemporary spatial openness, focusing on natural light diffusion and serene courtyard integration.',
    architect: 'Kenji Takahashi',
    budget: '$2.1M'
  },
  {
    id: 'p3',
    title: 'Vertex Tech Tower Facade',
    category: 'Commercial',
    location: 'Frankfurt, Germany',
    year: '2025',
    area: '18,500 sq.m',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80&auto=format&fit=crop',
    blueprintImage: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=1200&q=80&auto=format&fit=crop',
    materials: ['Kinetic Shading Panels', 'Recycled Anodized Aluminum', 'Smart Electrochromic Glass', 'Structural Titanium Truss'],
    description: 'An energy-positive commercial skyscraper featuring an automated dynamic louver facade that dynamically responds to solar trajectories.',
    architect: 'Elena Rostova & SPATIAL Team',
    budget: '$34.0M'
  },
  {
    id: 'p4',
    title: 'NEXUS Cultural Pavilion',
    category: 'Urban',
    location: 'Copenhagen, Denmark',
    year: '2024',
    area: '3,800 sq.m',
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1200&q=80&auto=format&fit=crop',
    blueprintImage: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=1200&q=80&auto=format&fit=crop',
    materials: ['Cross-Laminated Timber (CLT)', 'Recycled Copper Cladding', 'Permeable Bio-Pavement', 'Green Roof Substrate'],
    description: 'A civic landmark designed for public art installations, combining mass timber construction with open public staircases and urban rainwater harvesting.',
    architect: 'Lars Lindqvist',
    budget: '$11.5M'
  },
  {
    id: 'p5',
    title: 'Aura Waterfront Estate',
    category: 'Residential',
    location: 'Vancouver, Canada',
    year: '2025',
    area: '1,800 sq.m',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80&auto=format&fit=crop',
    blueprintImage: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=1200&q=80&auto=format&fit=crop',
    materials: ['Charred Shou Sugi Ban Wood', 'Floor-to-Ceiling Structural Glass', 'Basalt Stone Terraces'],
    description: 'Overlooking coastal fjords, this multi-tiered sanctuary incorporates infinity-edge reflection pools and passive solar thermal regulation.',
    architect: 'Marcus Vance',
    budget: '$8.2M'
  },
  {
    id: 'p6',
    title: 'Komorebi Innovation Park',
    category: 'Commercial',
    location: 'Singapore',
    year: '2026',
    area: '24,000 sq.m',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80&auto=format&fit=crop',
    blueprintImage: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=1200&q=80&auto=format&fit=crop',
    materials: ['Vertical Bio-Façade Gardens', 'Ultra-High-Performance Concrete', 'BIPV Solar Glass'],
    description: 'A tropical high-tech R&D campus featuring integrated sky gardens, natural wind-tunnel cooling corridors, and zero carbon footprint design.',
    architect: 'SPATIAL Atelier Global',
    budget: '$45.0M'
  }
];

export default function ArchitectureStudioTemplate({ onClose }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeDetailTab, setActiveDetailTab] = useState('photo'); // 'photo' | 'blueprint' | 'materials'
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    projectType: 'Residential Villa',
    budget: '$1M - $3M',
    location: '',
    description: ''
  });

  const categories = ['All', 'Residential', 'Commercial', 'Urban'];

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return PROJECTS_DATA;
    return PROJECTS_DATA.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => {
      setFormSubmitted(false);
      setIsConsultationOpen(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        projectType: 'Residential Villa',
        budget: '$1M - $3M',
        location: '',
        description: ''
      });
    }, 2500);
  };

  return (
    <div
      className="min-h-screen font-sans text-slate-100 bg-[#0c0e12] selection:bg-amber-500/30 selection:text-amber-200"
      style={{
        backgroundColor: 'var(--bg, #0c0e12)',
        color: 'var(--text, #f1f5f9)'
      }}
    >
      {/* Top Bar / Navigation */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#0c0e12]/85 border-b border-white/10 px-4 md:px-8 py-4 flex items-center justify-between transition-all">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Building className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-widest uppercase text-white font-mono">
              SPATIAL <span className="text-amber-400 font-light">ATELIER</span>
            </span>
            <p className="text-[10px] text-slate-400 font-mono tracking-wider">ARCHITECTURAL DESIGN & PLANNING</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-xs font-mono tracking-wider text-slate-300">
          <a href="#projects" className="hover:text-amber-400 transition-colors">PROJECTS</a>
          <a href="#transformation" className="hover:text-amber-400 transition-colors">TRANSFORMATION</a>
          <a href="#methodology" className="hover:text-amber-400 transition-colors">METHODOLOGY</a>
          <a href="#studio" className="hover:text-amber-400 transition-colors">STUDIO</a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsConsultationOpen(true)}
            className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-all flex items-center gap-2 shadow-lg shadow-amber-500/10"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>BOOK CONSULTATION</span>
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-lg border border-white/10 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              title="Close Showcase"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center px-4 md:px-8 py-16 overflow-hidden">
        {/* Background Image overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80&auto=format&fit=crop"
            alt="Minimalist Architecture Hero"
            onError={(e) => handleImageError(e)}
            className="w-full h-full object-cover object-center opacity-30 filter brightness-90 saturate-50 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0e12] via-[#0c0e12]/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0c0e12] via-transparent to-[#0c0e12]" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs font-mono tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Monolithic & Sustainable Spatial Design</span>
          </div>

          <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight text-white leading-none">
            SCULPTING <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500">VOID & STRUCTURE</span>
          </h1>

          <p className="max-w-2xl mx-auto text-base md:text-xl text-slate-300 font-light leading-relaxed">
            We curate minimalist structural narratives where raw materiality meets precision engineering. Crafting spaces that endure across generations.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <a
              href="#projects"
              className="px-6 py-3.5 rounded-xl bg-white text-slate-950 font-bold text-xs tracking-wider uppercase hover:bg-slate-200 transition-all flex items-center gap-2 shadow-xl"
            >
              <span>EXPLORE WORKS</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              onClick={() => setIsConsultationOpen(true)}
              className="px-6 py-3.5 rounded-xl border border-white/20 bg-white/5 backdrop-blur-md text-white font-bold text-xs tracking-wider uppercase hover:bg-white/10 transition-all flex items-center gap-2"
            >
              <Ruler className="w-4 h-4 text-amber-400" />
              <span>REQUEST BLUEPRINT AUDIT</span>
            </button>
          </div>

          {/* Stats Metrics Counter */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-12 border-t border-white/10">
            <div className="p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/5">
              <div className="text-3xl font-mono font-bold text-amber-400">48+</div>
              <div className="text-xs text-slate-400 font-mono uppercase tracking-wider mt-1">Global Design Awards</div>
            </div>
            <div className="p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/5">
              <div className="text-3xl font-mono font-bold text-white">120+</div>
              <div className="text-xs text-slate-400 font-mono uppercase tracking-wider mt-1">Completed Structures</div>
            </div>
            <div className="p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/5">
              <div className="text-3xl font-mono font-bold text-amber-400">14</div>
              <div className="text-xs text-slate-400 font-mono uppercase tracking-wider mt-1">Countries Operating</div>
            </div>
            <div className="p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/5">
              <div className="text-3xl font-mono font-bold text-white">100%</div>
              <div className="text-xs text-slate-400 font-mono uppercase tracking-wider mt-1">Zero-Carbon Rated</div>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Filterable Portfolio Bento Grid */}
      <section id="projects" className="py-20 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-mono text-amber-400 tracking-widest uppercase">PORTFOLIO SHOWCASE</span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-white mt-1">ARCHITECTURAL WORKS</h2>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all ${
                  activeCategory === cat
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              onClick={() => {
                setSelectedProject(project);
                setActiveDetailTab('photo');
              }}
              className="group cursor-pointer rounded-2xl bg-white/5 border border-white/10 overflow-hidden hover:border-amber-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/10 flex flex-col"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-900">
                <img
                  src={project.image}
                  alt={project.title}
                  onError={(e) => handleImageError(e)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono text-amber-300 uppercase">
                  {project.category}
                </div>
                <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono text-slate-300">
                  {project.year}
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <span className="text-xs font-mono text-amber-400 flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" /> EXPLORE BLUEPRINT & DETAILS
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-amber-400 transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-500" />
                    {project.location}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>SCALE: {project.area}</span>
                  <span className="text-amber-400 flex items-center gap-1">
                    DETAILS <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section: Before / After Structural Comparison Slider */}
      <section id="transformation" className="py-20 px-4 md:px-8 bg-black/40 border-y border-white/10">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-mono text-amber-400 tracking-widest uppercase">TRANSFORMATION AUDIT</span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-white">BEFORE vs AFTER STRUCTURAL REVAMP</h2>
            <p className="text-sm text-slate-400 font-light">
              Drag the interactive comparison slider to examine structural adaptive reuse from derelict industrial skeleton to monolithic low-energy atelier.
            </p>
          </div>

          {/* Draggable Slider Widget */}
          <div className="relative max-w-4xl mx-auto aspect-[16/9] rounded-2xl overflow-hidden border border-white/20 shadow-2xl select-none">
            {/* After Image (Full width background) */}
            <img
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80&auto=format&fit=crop"
              alt="Completed Structural Design"
              onError={(e) => handleImageError(e)}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute top-4 right-4 px-3 py-1 rounded-md bg-amber-500 text-slate-950 font-mono text-xs font-bold uppercase shadow">
              AFTER: COMPLETED ATELIER
            </div>

            {/* Before Image (Clipped overlay) */}
            <div
              className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-amber-400"
              style={{ width: `${sliderPosition}%` }}
            >
              <img
                src="https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=1200&q=80&auto=format&fit=crop"
                alt="Original Concrete Blueprint Skeleton"
                onError={(e) => handleImageError(e)}
                className="absolute inset-0 w-full h-full object-cover max-w-none"
                style={{ width: '100%', height: '100%' }}
              />
              <div className="absolute top-4 left-4 px-3 py-1 rounded-md bg-black/80 backdrop-blur-md border border-white/20 text-white font-mono text-xs font-bold uppercase shadow">
                BEFORE: RAW BLUEPRINT & SITE
              </div>
            </div>

            {/* Drag Handle Indicator */}
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-amber-500 text-slate-950 border-2 border-white flex items-center justify-center shadow-xl cursor-ew-resize pointer-events-none"
              style={{ left: `${sliderPosition}%` }}
            >
              <Sliders className="w-4 h-4" />
            </div>

            {/* Range Controller overlay */}
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPosition}
              onChange={(e) => setSliderPosition(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
            />
          </div>
          <div className="text-center font-mono text-xs text-slate-400">
            SLIDER POSITION: <span className="text-amber-400 font-bold">{sliderPosition}%</span> (Move mouse or slider across image)
          </div>
        </div>
      </section>

      {/* Section: Methodology & Process */}
      <section id="methodology" className="py-20 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <span className="text-xs font-mono text-amber-400 tracking-widest uppercase">PRECISION METHODOLOGY</span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-white">FOUR-STAGE DESIGN AUDIT</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              num: '01',
              title: 'Topographic Analysis',
              desc: 'Solar orientation, wind tunnel modeling, seismic load testing, and local biodiversity integration.'
            },
            {
              num: '02',
              title: 'Volumetric Drafting',
              desc: 'Generative parametric modeling, structural stress distribution, and spatial light optimization.'
            },
            {
              num: '03',
              title: 'Material Science',
              desc: 'Sourcing tactile, low-embodied-carbon concrete, mass timber, and recycled architectural metals.'
            },
            {
              num: '04',
              title: 'Construction Audit',
              desc: 'On-site robotic alignment, thermal envelope verification, and net-zero energy certification.'
            }
          ].map((item) => (
            <div
              key={item.num}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-amber-500/40 transition-all space-y-4"
            >
              <div className="text-4xl font-mono font-bold text-amber-400">{item.num}</div>
              <h3 className="text-xl font-bold text-white">{item.title}</h3>
              <p className="text-xs text-slate-400 font-light leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Modal: Project Detail Lightbox & Blueprint View */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 md:p-8 overflow-y-auto">
          <div className="relative w-full max-w-5xl rounded-3xl bg-[#12161f] border border-white/20 overflow-hidden shadow-2xl space-y-0 my-auto">
            {/* Modal Header */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-black/40">
              <div>
                <span className="text-xs font-mono text-amber-400 uppercase tracking-wider">{selectedProject.category} • {selectedProject.year}</span>
                <h3 className="text-2xl md:text-3xl font-extrabold text-white">{selectedProject.title}</h3>
              </div>

              <button
                onClick={() => setSelectedProject(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content Split */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
              {/* Left Viewport (2 cols) */}
              <div className="lg:col-span-2 p-6 bg-black/60 border-r border-white/10 flex flex-col space-y-4">
                {/* View Tabs */}
                <div className="flex items-center gap-2 p-1 rounded-xl bg-white/5 border border-white/10 self-start text-xs font-mono">
                  <button
                    onClick={() => setActiveDetailTab('photo')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      activeDetailTab === 'photo' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    HIGH-RES PHOTOGRAPHY
                  </button>
                  <button
                    onClick={() => setActiveDetailTab('blueprint')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      activeDetailTab === 'blueprint' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    FLOOR PLAN BLUEPRINT
                  </button>
                </div>

                {/* Display Media */}
                <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-900 border border-white/10">
                  {activeDetailTab === 'photo' ? (
                    <img
                      src={selectedProject.image}
                      alt={selectedProject.title}
                      onError={(e) => handleImageError(e)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="relative w-full h-full bg-[#0a1424] flex items-center justify-center p-4">
                      <img
                        src={selectedProject.blueprintImage}
                        alt="Architectural Blueprint"
                        onError={(e) => handleImageError(e)}
                        className="w-full h-full object-contain filter invert opacity-80"
                      />
                      <div className="absolute bottom-3 left-3 px-3 py-1 rounded bg-black/80 text-[10px] font-mono text-cyan-400 border border-cyan-500/30">
                        CAD DRAWING SCALE 1:100 • REINFORCED STRUCTURAL GRID
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Details Sidebar (1 col) */}
              <div className="p-6 space-y-6 flex flex-col justify-between bg-[#12161f]">
                <div className="space-y-4">
                  <h4 className="text-xs font-mono uppercase tracking-widest text-amber-400">ARCHITECTURAL SPECIFICATIONS</h4>
                  
                  <p className="text-xs text-slate-300 font-light leading-relaxed">
                    {selectedProject.description}
                  </p>

                  <div className="space-y-2 pt-2 border-t border-white/10 text-xs font-mono">
                    <div className="flex justify-between py-1 text-slate-400 border-b border-white/5">
                      <span>LOCATION:</span>
                      <span className="text-white font-bold">{selectedProject.location}</span>
                    </div>
                    <div className="flex justify-between py-1 text-slate-400 border-b border-white/5">
                      <span>TOTAL SCALE:</span>
                      <span className="text-white font-bold">{selectedProject.area}</span>
                    </div>
                    <div className="flex justify-between py-1 text-slate-400 border-b border-white/5">
                      <span>LEAD ARCHITECT:</span>
                      <span className="text-white font-bold">{selectedProject.architect}</span>
                    </div>
                    <div className="flex justify-between py-1 text-slate-400 border-b border-white/5">
                      <span>BUDGET TIER:</span>
                      <span className="text-amber-400 font-bold">{selectedProject.budget}</span>
                    </div>
                  </div>

                  <div>
                    <h5 className="text-xs font-mono uppercase text-slate-400 mb-2">MATERIALITY PALETTE</h5>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedProject.materials.map((m, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono text-slate-300">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedProject(null);
                    setIsConsultationOpen(true);
                  }}
                  className="w-full py-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-amber-400 transition-all flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  <span>INQUIRE ABOUT SIMILAR PROJECT</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Architectural Consultation Request Form */}
      {isConsultationOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-xl rounded-3xl bg-[#12161f] border border-amber-500/30 overflow-hidden shadow-2xl p-6 md:p-8 space-y-6 my-auto">
            <button
              onClick={() => setIsConsultationOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {formSubmitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500 text-amber-400 flex items-center justify-center mx-auto animate-bounce">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-white">CONSULTATION REQUEST SUBMITTED</h3>
                <p className="text-xs text-slate-400 font-mono max-w-md mx-auto">
                  Our principal architectural team will analyze your project brief and return with a spatial audit proposal within 48 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                  <span className="text-xs font-mono text-amber-400 uppercase tracking-widest">START A PROJECT</span>
                  <h3 className="text-2xl font-extrabold text-white mt-1">ARCHITECTURAL CONSULTATION</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">YOUR FULL NAME</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Eleanor Vance"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">EMAIL ADDRESS</label>
                    <input
                      type="email"
                      required
                      placeholder="eleanor@studio.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">PROJECT TYPE</label>
                    <select
                      value={formData.projectType}
                      onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-500 font-mono"
                    >
                      <option value="Residential Villa" className="bg-slate-900">Residential Villa</option>
                      <option value="Commercial Tower" className="bg-slate-900">Commercial Tower</option>
                      <option value="Urban Masterplan" className="bg-slate-900">Urban Masterplan</option>
                      <option value="Interior Transformation" className="bg-slate-900">Interior Transformation</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">ESTIMATED BUDGET</label>
                    <select
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-500 font-mono"
                    >
                      <option value="$500k - $1M" className="bg-slate-900">$500k - $1M</option>
                      <option value="$1M - $3M" className="bg-slate-900">$1M - $3M</option>
                      <option value="$3M - $10M" className="bg-slate-900">$3M - $10M</option>
                      <option value="$10M+" className="bg-slate-900">$10M+</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">SITE LOCATION</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Zurich, Switzerland"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">PROJECT VISION & REQUIREMENTS</label>
                  <textarea
                    rows={3}
                    placeholder="Describe spatial goals, site context, or timeline..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-amber-400 transition-all flex items-center justify-center gap-2 shadow-lg"
                >
                  <Calendar className="w-4 h-4" />
                  <span>TRANSMIT BRIEF FOR AUDIT</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer id="studio" className="border-t border-white/10 bg-black/60 py-12 px-4 md:px-8 text-xs font-mono text-slate-400">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <span className="text-sm font-bold text-white tracking-widest uppercase">SPATIAL ATELIER</span>
            <p className="text-slate-500 font-light">
              International architectural practice dedicated to brutalist minimalism, passive thermal engineering, and spatial longevity.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-white font-bold uppercase text-[11px]">STUDIO LOCATIONS</h4>
            <p>Zurich: Bahnhofstrasse 42</p>
            <p>Tokyo: Minato City, Aoyama 1-4-2</p>
            <p>New York: Soho, Broadway 520</p>
          </div>

          <div className="space-y-2">
            <h4 className="text-white font-bold uppercase text-[11px]">DIRECT CONTACT</h4>
            <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-amber-400" /> +41 44 210 9000</p>
            <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-amber-400" /> inquiry@spatial-atelier.arch</p>
          </div>

          <div className="space-y-2">
            <h4 className="text-white font-bold uppercase text-[11px]">PUBLICATIONS</h4>
            <p className="text-slate-500">Architectural Digest 2025 Top 100</p>
            <p className="text-slate-500">Mies van der Rohe Award Nominee</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 mt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-slate-500">
          <span>© 2026 SPATIAL ATELIER LLC. ALL RIGHTS RESERVED.</span>
          <span>CRAFTED WITH TAILWIND & REACT</span>
        </div>
      </footer>
    </div>
  );
}
