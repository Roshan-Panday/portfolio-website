import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  BookOpen,
  Search,
  Play,
  Pause,
  Award,
  CheckCircle2,
  Star,
  Users,
  Clock,
  ChevronRight,
  X,
  Sparkles,
  Video,
  FileCode,
  Tag,
  ShieldCheck
} from 'lucide-react';

const handleImageError = (e, fallbackSrc) => {
  e.target.onerror = null;
  e.target.src =
    fallbackSrc ||
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80&auto=format&fit=crop';
};

const COURSES = [
  {
    id: 'course-1',
    title: 'Full-Stack Modern Web Engineering & React 19',
    category: 'Coding',
    level: 'Intermediate to Advanced',
    rating: 4.9,
    students: '12,450',
    duration: '48 Hours (12 Modules)',
    instructor: 'Alex Rivera (ex-Meta Senior Architect)',
    price: 199,
    image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80&auto=format&fit=crop',
    description: 'Master full-stack JavaScript, TypeScript, Next.js App Router, Tailwind CSS, GraphQL, microservices architecture, and production deployment on Vercel/AWS.',
    syllabus: [
      { module: 'Module 1: Next.js 15 & Server Components Architecture', duration: '4h 15m', lessons: ['Server Actions', 'Streaming & Suspense', 'Parallel Routes'] },
      { module: 'Module 2: TypeScript Design Patterns & Generics', duration: '6h 30m', lessons: ['Type narrowing', 'Conditional types', 'AST Transformers'] },
      { module: 'Module 3: Database ORM & Prisma Schema Design', duration: '5h 00m', lessons: ['PostgreSQL Indexing', 'Prisma Migrations', 'Connection Pooling'] }
    ]
  },
  {
    id: 'course-2',
    title: 'Generative AI Engineering & LLM Orchestration',
    category: 'AI & Data',
    level: 'Advanced',
    rating: 4.95,
    students: '8,920',
    duration: '36 Hours (9 Modules)',
    instructor: 'Dr. Elena Rostova (OpenAI Fellow)',
    price: 249,
    image: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=1200&q=80&auto=format&fit=crop',
    description: 'Build production AI applications with LangChain, LlamaIndex, RAG vector databases (Pinecone/Weaviate), fine-tuning open-source LLMs, and prompt engineering.',
    syllabus: [
      { module: 'Module 1: Vector Embeddings & Hybrid Search', duration: '5h 00m', lessons: ['Cosine Similarity', 'Pinecone Indexing', 'BM25 Reranking'] },
      { module: 'Module 2: Building Autonomous AI Agentic Loops', duration: '6h 45m', lessons: ['Tool Calling', 'ReAct Architecture', 'Memory State Persistence'] }
    ]
  },
  {
    id: 'course-3',
    title: 'UI/UX Design Systems & High-Fidelity Prototyping',
    category: 'Design',
    level: 'Beginner to Intermediate',
    rating: 4.85,
    students: '15,300',
    duration: '40 Hours (10 Modules)',
    instructor: 'Sarah Jenkins (Lead Designer at Stripe)',
    price: 149,
    image: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=1200&q=80&auto=format&fit=crop',
    description: 'Construct scalable design systems in Figma, master auto-layout 5.0, variables, micro-interactions, dark mode tokens, and WCAG accessibility standards.',
    syllabus: [
      { module: 'Module 1: Design Tokens & Typography Scale', duration: '3h 30m', lessons: ['Variable Fonts', 'Semantic Color Schemes', 'Grid Layouts'] },
      { module: 'Module 2: Figma Auto-Layout & Interactive Components', duration: '5h 15m', lessons: ['Nested Auto-Layout', 'Component Variants', 'State Overrides'] }
    ]
  },
  {
    id: 'course-4',
    title: 'Product Management & SaaS Growth Mechanics',
    category: 'Business',
    level: 'Intermediate',
    rating: 4.8,
    students: '9,410',
    duration: '30 Hours (8 Modules)',
    instructor: 'David Kim (VPE Product at Linear)',
    price: 179,
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80&auto=format&fit=crop',
    description: 'Learn data-driven product roadmapping, PLG (Product-Led Growth) funnels, retention cohorts, user interview synthesis, and pricing tier optimization.',
    syllabus: [
      { module: 'Module 1: SaaS Metrics & Churn Cohort Analytics', duration: '4h 00m', lessons: ['LTV:CAC Ratio', 'Net Revenue Retention', 'Funnel Optimization'] }
    ]
  }
];

const INSTRUCTORS = [
  {
    name: 'Alex Rivera',
    role: 'Ex-Meta Senior Architect',
    rating: 4.9,
    students: '34,000+',
    coursesCount: 6,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1200&q=80&auto=format&fit=crop'
  },
  {
    name: 'Dr. Elena Rostova',
    role: 'OpenAI Research Fellow',
    rating: 4.95,
    students: '21,500+',
    coursesCount: 4,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1200&q=80&auto=format&fit=crop'
  },
  {
    name: 'Sarah Jenkins',
    role: 'Lead UI/UX Designer at Stripe',
    rating: 4.88,
    students: '42,000+',
    coursesCount: 8,
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=1200&q=80&auto=format&fit=crop'
  }
];

export default function OnlineLearningTemplate({ onClose }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Course Detail Drawer/Modal State
  const [detailCourse, setDetailCourse] = useState(null);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);

  // Enrollment Modal State
  const [enrollModalOpen, setEnrollModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('self-paced');
  const [couponCode, setCouponCode] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [enrollSuccess, setEnrollSuccess] = useState(false);

  const filteredCourses = useMemo(() => {
    return COURSES.filter((course) => {
      const matchCat = activeCategory === 'All' || course.category === activeCategory;
      const matchSearch =
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  const handleOpenDetail = (course) => {
    setDetailCourse(course);
    setIsPlayingVideo(false);
  };

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (couponCode.trim().toUpperCase() === 'EDUX20') {
      setDiscountApplied(true);
    } else {
      alert('Invalid coupon code. Try EDUX20 for 20% OFF.');
    }
  };

  const getFinalPrice = () => {
    if (!detailCourse) return 0;
    let base = detailCourse.price;
    if (selectedPlan === 'bootcamp') base = detailCourse.price + 150;
    if (selectedPlan === 'mentorship') base = detailCourse.price + 350;

    if (discountApplied) {
      base = base * 0.8;
    }
    return Math.round(base);
  };

  return (
    <div
      className="min-h-screen font-sans text-slate-100 relative overflow-x-hidden selection:bg-indigo-500 selection:text-white"
      style={{
        backgroundColor: 'var(--bg, #090a16)',
        color: 'var(--text, #f0f3ff)'
      }}
    >
      {/* Navigation Header */}
      <header className="sticky top-0 z-30 bg-[#090a16]/85 backdrop-blur-md border-b border-indigo-500/20 px-4 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 font-black">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-white uppercase">
                EDUX Academy
              </span>
              <span className="text-[10px] text-indigo-400 font-mono block -mt-1 tracking-widest uppercase">
                Tech Bootcamps & AI
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-300 uppercase tracking-wider">
            <a href="#courses" className="hover:text-indigo-400 transition">Course Catalog</a>
            <a href="#instructors" className="hover:text-indigo-400 transition">Instructors</a>
            <a href="#certificate" className="hover:text-indigo-400 transition">Certification</a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setDetailCourse(COURSES[0]);
                setEnrollModalOpen(true);
              }}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white px-4 py-2 rounded-xl font-bold text-xs shadow-lg shadow-indigo-500/25 transition active:scale-95 uppercase tracking-wide"
            >
              Enroll Now
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="relative py-16 lg:py-24 px-4 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono">
              <Sparkles className="w-4 h-4" /> 2026 Curriculum Updated • Live Mentorship Active
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
              Build Real Systems. <br />
              <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
                Master Next-Gen Tech.
              </span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
              Industry-validated bootcamps engineered by lead engineers from OpenAI, Meta, and Stripe. Complete hands-on capstone projects and earn verifiable digital credentials.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#courses"
                className="bg-indigo-500 hover:bg-indigo-400 text-white font-bold px-6 py-3.5 rounded-xl text-xs uppercase tracking-wider shadow-xl shadow-indigo-500/25 transition flex items-center gap-2"
              >
                Explore Courses <ChevronRight className="w-4 h-4" />
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800 max-w-lg font-mono">
              <div>
                <div className="text-2xl font-black text-white">48,000+</div>
                <div className="text-[11px] text-slate-400">Enrolled Students</div>
              </div>
              <div>
                <div className="text-2xl font-black text-indigo-400">94%</div>
                <div className="text-[11px] text-slate-400">Career Placement</div>
              </div>
              <div>
                <div className="text-2xl font-black text-white">4.9 / 5.0</div>
                <div className="text-[11px] text-slate-400">Avg Course Score</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden border border-indigo-500/30 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80&auto=format&fit=crop"
                alt="Student Coding Laptop"
                onError={handleImageError}
                className="w-full h-[380px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090a16] via-transparent to-transparent"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Search & Category Pills */}
      <section id="courses" className="py-12 px-4 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span className="text-xs font-mono text-indigo-400 uppercase tracking-widest block mb-1">
              Curated Bootcamps
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              Course Catalog & Tracks
            </h2>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search course title or skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
          {['All', 'Coding', 'AI & Data', 'Design', 'Business'].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                activeCategory === cat
                  ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Course Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-2xl overflow-hidden flex flex-col justify-between transition group hover:-translate-y-1 shadow-lg"
            >
              <div>
                <div className="relative h-44 overflow-hidden bg-slate-950">
                  <img
                    src={course.image}
                    alt={course.title}
                    onError={handleImageError}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-slate-950/80 px-2.5 py-0.5 rounded-full border border-white/10 text-[11px] font-mono font-semibold text-indigo-300">
                    {course.category}
                  </div>
                  <div className="absolute bottom-3 right-3 bg-slate-950/80 px-2 py-0.5 rounded text-[11px] font-mono text-amber-300 flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-400" /> {course.rating}
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition line-clamp-2">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2">{course.description}</p>
                  <div className="text-[11px] text-slate-500 font-mono space-y-1">
                    <p>Instructor: {course.instructor}</p>
                    <p>Duration: {course.duration}</p>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 flex items-center justify-between border-t border-slate-800/80 mt-2">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-mono block">Tuition</span>
                  <span className="text-lg font-black text-white">${course.price}</span>
                </div>
                <button
                  onClick={() => handleOpenDetail(course)}
                  className="bg-indigo-500/10 hover:bg-indigo-500 text-indigo-300 hover:text-white border border-indigo-500/30 px-3.5 py-2 rounded-xl text-xs font-bold transition"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Instructors Section */}
      <section id="instructors" className="py-16 px-4 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-2 mb-12">
          <span className="text-xs font-mono text-indigo-400 uppercase tracking-widest">World-Class Mentors</span>
          <h2 className="text-3xl font-black text-white">Learn from Industry Pioneers</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {INSTRUCTORS.map((ins, idx) => (
            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center gap-4 shadow-lg">
              <img src={ins.avatar} alt={ins.name} onError={handleImageError} className="w-16 h-16 rounded-full object-cover border-2 border-indigo-500/40 shrink-0" />
              <div>
                <h4 className="text-base font-bold text-white">{ins.name}</h4>
                <p className="text-xs text-indigo-400 font-mono">{ins.role}</p>
                <div className="flex items-center gap-3 text-xs text-slate-400 mt-2 font-mono">
                  <span>★ {ins.rating}</span>
                  <span>{ins.students} Students</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-12 px-4 lg:px-8 mt-16 font-mono text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-400" />
              <span className="font-black text-lg text-white font-sans">EDUX Academy</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Interactive technology bootcamps designed for real-world software engineering and AI deployment.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3 uppercase text-indigo-400">Popular Tracks</h4>
            <ul className="space-y-1 text-slate-400">
              <li>Full-Stack Web Dev</li>
              <li>Generative AI & LLMs</li>
              <li>UI/UX Design Systems</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3 uppercase text-indigo-400">Student Support</h4>
            <div className="space-y-1 text-slate-400">
              <p>24/7 Discord Community</p>
              <p>1-on-1 Code Reviews</p>
              <p>Career Services & Resume Audit</p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3 uppercase text-indigo-400">Certifications</h4>
            <p className="text-slate-400">Verifiable Web3 & LinkedIn Digital Credentials upon completion.</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-slate-900 mt-8 pt-6 text-center text-[11px] text-slate-500">
          © 2026 EDUX Academy Inc. All Rights Reserved. React Showcase Template.
        </div>
      </footer>

      {/* Course Detail Modal / Drawer */}
      {detailCourse && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-indigo-500/30 rounded-3xl max-w-3xl w-full p-6 md:p-8 relative shadow-2xl text-white max-h-[90vh] overflow-y-auto space-y-6">
            <button
              onClick={() => setDetailCourse(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Simulated Video Player */}
            <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-video border border-slate-800 flex items-center justify-center">
              <img
                src={detailCourse.image}
                alt={detailCourse.title}
                onError={handleImageError}
                className="w-full h-full object-cover opacity-60"
              />
              <button
                onClick={() => setIsPlayingVideo(!isPlayingVideo)}
                className="w-16 h-16 rounded-full bg-indigo-500 hover:bg-indigo-400 text-white flex items-center justify-center shadow-xl shadow-indigo-500/40 transition z-10"
              >
                {isPlayingVideo ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
              </button>
              {isPlayingVideo && (
                <div className="absolute bottom-4 left-4 right-4 bg-slate-950/90 backdrop-blur-md p-3 rounded-xl border border-white/10 text-xs font-mono flex items-center justify-between text-indigo-300">
                  <span>▶ Playing Course Overview Demo (02:45 / 14:10)</span>
                  <span className="animate-pulse text-emerald-400">1080p HD</span>
                </div>
              )}
            </div>

            <div>
              <span className="text-xs font-mono text-indigo-400 uppercase">{detailCourse.category} Track</span>
              <h3 className="text-2xl font-bold text-white mt-1">{detailCourse.title}</h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">{detailCourse.description}</p>
            </div>

            {/* Syllabus Breakdown */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-white uppercase font-mono">Syllabus & Curriculum</h4>
              <div className="space-y-2">
                {detailCourse.syllabus?.map((mod, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2">
                    <div className="flex justify-between font-mono font-bold text-indigo-300">
                      <span>{mod.module}</span>
                      <span>{mod.duration}</span>
                    </div>
                    <ul className="list-disc list-inside text-slate-400 text-[11px] space-y-0.5">
                      {mod.lessons.map((les, lIdx) => (
                        <li key={lIdx}>{les}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-800 pt-4">
              <div>
                <span className="text-xs text-slate-400 font-mono block">Course Tuition</span>
                <span className="text-2xl font-extrabold text-white">${detailCourse.price}</span>
              </div>
              <button
                onClick={() => setEnrollModalOpen(true)}
                className="bg-indigo-500 hover:bg-indigo-400 text-white font-extrabold px-6 py-3 rounded-xl text-xs uppercase tracking-wider shadow-lg shadow-indigo-500/25 transition"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enrollment Checkout Modal */}
      {enrollModalOpen && detailCourse && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-indigo-500/40 rounded-3xl max-w-md w-full p-6 md:p-8 relative shadow-2xl text-white space-y-6">
            <button
              onClick={() => setEnrollModalOpen(false)}
              className="absolute top-5 right-5 p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            {!enrollSuccess ? (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-mono text-indigo-400 uppercase tracking-widest">Enrollment Checkout</span>
                  <h3 className="text-xl font-bold text-white mt-1">{detailCourse.title}</h3>
                </div>

                {/* Plan Tier Selector */}
                <div className="space-y-2">
                  <label className="block text-xs font-mono text-slate-300">Select Learning Tier</label>
                  <div className="space-y-2">
                    {[
                      { id: 'self-paced', label: 'Self-Paced Course Only', price: detailCourse.price },
                      { id: 'bootcamp', label: 'Live Bootcamp + Projects (+$150)', price: detailCourse.price + 150 },
                      { id: 'mentorship', label: '1-on-1 Mentorship (+$350)', price: detailCourse.price + 350 }
                    ].map((tier) => (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setSelectedPlan(tier.id)}
                        className={`w-full p-3 rounded-xl border text-xs font-mono flex items-center justify-between transition ${
                          selectedPlan === tier.id
                            ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        <span>{tier.label}</span>
                        <span className="font-bold text-white">${tier.price}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Coupon Code Input */}
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Coupon Code (Try EDUX20)"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono uppercase text-white focus:outline-none focus:border-indigo-400"
                  />
                  <button
                    type="submit"
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2.5 rounded-xl text-xs font-mono font-bold transition"
                  >
                    Apply
                  </button>
                </form>

                {discountApplied && (
                  <p className="text-xs text-emerald-400 font-mono">✓ 20% Discount Code Applied!</p>
                )}

                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 font-mono text-xs space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal:</span>
                    <span>${selectedPlan === 'self-paced' ? detailCourse.price : selectedPlan === 'bootcamp' ? detailCourse.price + 150 : detailCourse.price + 350}</span>
                  </div>
                  {discountApplied && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount (20%):</span>
                      <span>-20%</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-white pt-2 border-t border-slate-800 text-sm">
                    <span>Total Amount:</span>
                    <span className="text-indigo-400">${getFinalPrice()} USD</span>
                  </div>
                </div>

                <button
                  onClick={() => setEnrollSuccess(true)}
                  className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-extrabold py-3.5 rounded-xl text-xs uppercase tracking-wider shadow-lg shadow-indigo-500/25 transition"
                >
                  Complete Enrollment
                </button>
              </div>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto border border-indigo-500/40">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-white">Enrollment Successful!</h3>
                <p className="text-slate-300 text-xs max-w-xs mx-auto">
                  You are now registered in <span className="text-indigo-300 font-bold">{detailCourse.title}</span>. Access details sent to your student email.
                </p>
                <button
                  onClick={() => {
                    setEnrollModalOpen(false);
                    setDetailCourse(null);
                  }}
                  className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-extrabold py-3 rounded-xl text-xs uppercase tracking-wider transition"
                >
                  Go to Student Portal
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
