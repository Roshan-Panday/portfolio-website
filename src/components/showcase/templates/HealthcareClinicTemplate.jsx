import React, { useState, useMemo } from 'react';
import {
  Stethoscope,
  PhoneCall,
  Calendar,
  Clock,
  User,
  ShieldCheck,
  Search,
  MapPin,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  X,
  AlertTriangle,
  Award,
  HeartPulse,
  Activity,
  FileText,
  Ambulance,
  Star
} from 'lucide-react';

const handleImageError = (e, fallbackSrc) => {
  e.target.onerror = null;
  e.target.src =
    fallbackSrc ||
    'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&q=80&auto=format&fit=crop';
};

const DOCTORS = [
  {
    id: 'doc-1',
    name: 'Dr. Elena Rostova',
    specialty: 'Chief Cardiologist',
    department: 'cardiology',
    experience: '16+ Years Experience',
    rating: 4.9,
    reviews: 142,
    availability: 'Available Today',
    availableSlots: ['09:00 AM', '11:30 AM', '02:00 PM', '04:30 PM'],
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=1200&q=80&auto=format&fit=crop',
    education: 'MD - Harvard Medical School',
    consultationFee: '$180'
  },
  {
    id: 'doc-2',
    name: 'Dr. Marcus Vance',
    specialty: 'Senior Neurologist',
    department: 'neurology',
    experience: '14+ Years Experience',
    rating: 4.8,
    reviews: 98,
    availability: 'Available Tomorrow',
    availableSlots: ['10:00 AM', '01:00 PM', '03:30 PM'],
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=1200&q=80&auto=format&fit=crop',
    education: 'MD, PhD - Johns Hopkins',
    consultationFee: '$210'
  },
  {
    id: 'doc-3',
    name: 'Dr. Sophia Chen',
    specialty: 'Pediatric Specialist',
    department: 'pediatrics',
    experience: '10+ Years Experience',
    rating: 5.0,
    reviews: 215,
    availability: 'Available Today',
    availableSlots: ['08:30 AM', '10:30 AM', '01:30 PM', '03:00 PM'],
    image: 'https://images.unsplash.com/photo-1594824813566-88855ce78961?w=1200&q=80&auto=format&fit=crop',
    education: 'MD - Stanford Health',
    consultationFee: '$150'
  },
  {
    id: 'doc-4',
    name: 'Dr. James Thorne',
    specialty: 'Orthopedic Surgeon',
    department: 'orthopedics',
    experience: '18+ Years Experience',
    rating: 4.9,
    reviews: 176,
    availability: 'Available Thursday',
    availableSlots: ['09:15 AM', '11:00 AM', '02:30 PM'],
    image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=1200&q=80&auto=format&fit=crop',
    education: 'MD - Mayo Clinic College',
    consultationFee: '$240'
  },
  {
    id: 'doc-5',
    name: 'Dr. Amara Okafor',
    specialty: 'Dermatologist & Laser Specialist',
    department: 'dermatology',
    experience: '9+ Years Experience',
    rating: 4.9,
    reviews: 130,
    availability: 'Available Today',
    availableSlots: ['11:00 AM', '02:00 PM', '04:00 PM'],
    image: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=1200&q=80&auto=format&fit=crop',
    education: 'MD - Columbia University',
    consultationFee: '$165'
  },
  {
    id: 'doc-6',
    name: 'Dr. Robert Stirling',
    specialty: 'Emergency Medicine Director',
    department: 'emergency',
    experience: '20+ Years Experience',
    rating: 4.9,
    reviews: 310,
    availability: '24/7 On Duty',
    availableSlots: ['Immediate', '01:00 PM', '05:00 PM'],
    image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1200&q=80&auto=format&fit=crop',
    education: 'MD - Oxford University',
    consultationFee: '$200'
  }
];

const PATIENT_ADVICE = [
  {
    id: 'advice-1',
    title: 'Pre-Surgery & Procedure Fasting Guidelines',
    category: 'Surgical Care',
    content:
      'Patients undergoing elective surgery must refrain from eating solid food at least 8 hours prior to procedure. Clear liquids (water, clear broth) are permitted up to 2 hours before check-in. Always inform your anesthesiologist of prescription medications.'
  },
  {
    id: 'advice-2',
    title: '24/7 Telehealth & Urgent Virtual Consultation',
    category: 'Urgent Care',
    content:
      'Our virtual triage system allows instant connection with board-certified physicians within 15 minutes for non-life-threatening symptoms such as high fever, mild rashes, sinus infections, or prescription refills.'
  },
  {
    id: 'advice-3',
    title: 'Pediatric Immunization & Health Screening Schedule',
    category: 'Pediatrics',
    content:
      'Regular developmental milestones tracking and CDC-recommended vaccines ensure complete protection for infants and toddlers. Download our child health passport app for automatic vaccination reminders.'
  },
  {
    id: 'advice-4',
    title: 'Cardiac Prevention & Stress Test Protocol',
    category: 'Cardiology',
    content:
      'Comprehensive lipid panel screenings, ECG readings, and stress echocardiograms are recommended annually for adults over 40 or individuals with family history of cardiovascular disorders.'
  }
];

export default function HealthcareClinicTemplate({ onClose }) {
  const [selectedDept, setSelectedDept] = useState('all');
  const [searchDoc, setSearchDoc] = useState('');
  const [showBanner, setShowBanner] = useState(true);
  const [emergencyModal, setEmergencyModal] = useState(false);
  const [openAccordion, setOpenAccordion] = useState(0);

  // Booking Modal State
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState(1);
  const [bookingData, setBookingData] = useState({
    department: 'cardiology',
    doctorId: 'doc-1',
    date: new Date().toISOString().split('T')[0],
    timeSlot: '09:00 AM',
    patientName: '',
    patientPhone: '',
    patientEmail: '',
    insuranceProvider: 'BlueCross Shield',
    notes: ''
  });
  const [bookingRef, setBookingRef] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const filteredDoctors = useMemo(() => {
    return DOCTORS.filter((doc) => {
      const matchDept = selectedDept === 'all' || doc.department === selectedDept;
      const matchName =
        doc.name.toLowerCase().includes(searchDoc.toLowerCase()) ||
        doc.specialty.toLowerCase().includes(searchDoc.toLowerCase());
      return matchDept && matchName;
    });
  }, [selectedDept, searchDoc]);

  const handleOpenBooking = (doctorId = 'doc-1', dept = 'cardiology') => {
    const doc = DOCTORS.find((d) => d.id === doctorId) || DOCTORS[0];
    setBookingData((prev) => ({
      ...prev,
      doctorId: doc.id,
      department: dept || doc.department,
      timeSlot: doc.availableSlots[0] || '09:00 AM'
    }));
    setBookingStep(1);
    setBookingSuccess(false);
    setBookingOpen(true);
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    const refCode = 'APX-' + Math.floor(10000 + Math.random() * 90000);
    setBookingRef(refCode);
    setBookingSuccess(true);
  };

  const selectedDoctorObj = DOCTORS.find((d) => d.id === bookingData.doctorId) || DOCTORS[0];

  return (
    <div
      className="min-h-screen font-sans text-slate-100 relative overflow-x-hidden selection:bg-teal-500 selection:text-white"
      style={{
        backgroundColor: 'var(--bg, #070e1b)',
        color: 'var(--text, #f0f4f8)'
      }}
    >
      {/* Top Emergency Ticker Banner */}
      {showBanner && (
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white px-4 py-2 text-xs md:text-sm font-semibold flex items-center justify-between shadow-lg relative z-30">
          <div className="flex items-center gap-2 max-w-5xl mx-auto w-full justify-center text-center md:justify-start">
            <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded text-[11px] font-mono uppercase tracking-wide animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" /> 24/7 Urgent Care
            </span>
            <span>Emergency Ambulance Dispatch Line:</span>
            <a href="tel:18005550199" className="underline font-mono font-bold tracking-wider hover:text-amber-200">
              1-800-555-0199
            </a>
            <span className="hidden lg:inline text-white/80">• Trauma Center Level 1 Active</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setEmergencyModal(true)}
              className="hidden sm:flex items-center gap-1.5 bg-white text-red-700 hover:bg-slate-100 text-xs px-3 py-1 rounded-full font-bold transition shadow"
            >
              <Ambulance className="w-3.5 h-3.5" /> Request Ambulance
            </button>
            <button
              onClick={() => setShowBanner(false)}
              className="text-white/80 hover:text-white p-1 rounded transition"
              title="Dismiss alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Header Nav */}
      <header className="sticky top-0 z-20 backdrop-blur-md bg-[#070e1b]/80 border-b border-teal-500/20 px-4 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-teal-500/20 text-slate-950 font-black">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-teal-300 via-cyan-200 to-white bg-clip-text text-transparent">
                ApexCare
              </span>
              <span className="text-xs text-teal-400 font-mono block -mt-1 tracking-widest uppercase">
                Medical Center
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#specialties" className="hover:text-teal-300 transition">Specialties</a>
            <a href="#doctors" className="hover:text-teal-300 transition">Doctor Directory</a>
            <a href="#patient-advice" className="hover:text-teal-300 transition">Patient Advice</a>
            <a href="#facilities" className="hover:text-teal-300 transition">Facilities</a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handleOpenBooking()}
              className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 px-4 py-2 rounded-xl font-bold text-xs md:text-sm flex items-center gap-2 shadow-lg shadow-teal-500/25 transition active:scale-95"
            >
              <Calendar className="w-4 h-4" /> Book Appointment
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition"
                title="Close Template"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-16 lg:py-24 px-4 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-mono">
              <ShieldCheck className="w-4 h-4" /> JCI Accredited Multi-Specialty Hospital
            </div>

            <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Advanced Healthcare <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-teal-300 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
                Centered Around You
              </span>
            </h1>

            <p className="text-slate-300 text-sm md:text-base max-w-xl leading-relaxed">
              Combining world-class medical specialists, cutting-edge surgical robotics, and compassionate patient care. Available 24/7 for urgent consultations and scheduled diagnostics.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => handleOpenBooking()}
                className="bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold px-6 py-3.5 rounded-xl shadow-xl shadow-teal-400/20 text-sm flex items-center gap-2 transition"
              >
                <Calendar className="w-4 h-4" /> Schedule Visit Now
              </button>
              <button
                onClick={() => setEmergencyModal(true)}
                className="bg-slate-800/80 hover:bg-slate-700 border border-red-500/40 text-red-400 hover:text-red-300 font-semibold px-5 py-3.5 rounded-xl text-sm flex items-center gap-2 transition"
              >
                <PhoneCall className="w-4 h-4" /> Emergency Triage
              </button>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800/80 max-w-lg">
              <div>
                <div className="text-2xl font-black text-white">45+</div>
                <div className="text-xs text-slate-400">Specialist Physicians</div>
              </div>
              <div>
                <div className="text-2xl font-black text-teal-400">99.4%</div>
                <div className="text-xs text-slate-400">Patient Satisfaction</div>
              </div>
              <div>
                <div className="text-2xl font-black text-white">24/7</div>
                <div className="text-xs text-slate-400">Emergency & ER</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden border border-teal-500/20 shadow-2xl group">
              <img
                src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1200&q=80&auto=format&fit=crop"
                alt="ApexCare Hospital Facility"
                onError={handleImageError}
                className="w-full h-[420px] object-cover group-hover:scale-105 transition duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070e1b] via-transparent to-transparent"></div>

              {/* Floating Badge */}
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-white/10 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Top Regional Medical Center</h4>
                  <p className="text-xs text-slate-400">Awarded #1 Cardiology & Surgery Facility 2025</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specialty Filter & Doctor Directory */}
      <section id="doctors" className="py-16 px-4 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-mono text-teal-400 uppercase tracking-widest block mb-1">
              Find Your Specialist
            </span>
            <h2 className="text-2xl md:text-4xl font-extrabold text-white">
              Medical Directory & Availability
            </h2>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search doctor or specialty..."
              value={searchDoc}
              onChange={(e) => setSearchDoc(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/80 text-sm text-white focus:outline-none focus:border-teal-400 transition"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
          {[
            { id: 'all', label: 'All Specialties' },
            { id: 'cardiology', label: 'Cardiology' },
            { id: 'neurology', label: 'Neurology' },
            { id: 'pediatrics', label: 'Pediatrics' },
            { id: 'orthopedics', label: 'Orthopedics' },
            { id: 'dermatology', label: 'Dermatology' },
            { id: 'emergency', label: 'Emergency Care' }
          ].map((dept) => (
            <button
              key={dept.id}
              onClick={() => setSelectedDept(dept.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                selectedDept === dept.id
                  ? 'bg-teal-400 text-slate-950 shadow-md shadow-teal-400/20'
                  : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-800'
              }`}
            >
              {dept.label}
            </button>
          ))}
        </div>

        {/* Doctor Grid */}
        {filteredDoctors.length === 0 ? (
          <div className="text-center py-16 bg-slate-900/40 rounded-2xl border border-slate-800">
            <User className="w-12 h-12 text-slate-500 mx-auto mb-3 animate-bounce" />
            <h3 className="text-lg font-bold text-slate-300">No doctors match your query</h3>
            <p className="text-xs text-slate-500 mt-1">Try clearing search filters or changing department.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDoctors.map((doc) => (
              <div
                key={doc.id}
                className="bg-slate-900/80 border border-slate-800 hover:border-teal-500/40 rounded-2xl overflow-hidden flex flex-col justify-between transition group hover:-translate-y-1 shadow-lg"
              >
                <div>
                  <div className="relative h-56 overflow-hidden bg-slate-950">
                    <img
                      src={doc.image}
                      alt={doc.name}
                      onError={handleImageError}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute top-3 right-3 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 text-[11px] font-semibold text-teal-300 flex items-center gap-1">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {doc.rating} ({doc.reviews})
                    </div>
                    <div className="absolute bottom-3 left-3 bg-teal-950/90 border border-teal-500/30 text-teal-300 text-[11px] font-mono px-2.5 py-0.5 rounded-full">
                      {doc.availability}
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="text-lg font-bold text-white group-hover:text-teal-300 transition">
                        {doc.name}
                      </h3>
                      <p className="text-xs text-teal-400 font-medium">{doc.specialty}</p>
                    </div>

                    <div className="text-xs text-slate-400 space-y-1 font-mono">
                      <div className="flex items-center gap-2">
                        <Award className="w-3.5 h-3.5 text-teal-400" />
                        <span>{doc.education}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{doc.experience}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 flex items-center justify-between border-t border-slate-800/80 mt-2">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-mono">Consultation Fee</span>
                    <span className="text-sm font-extrabold text-white">{doc.consultationFee}</span>
                  </div>
                  <button
                    onClick={() => handleOpenBooking(doc.id, doc.department)}
                    className="bg-teal-500/10 hover:bg-teal-500 text-teal-300 hover:text-slate-950 border border-teal-500/30 px-4 py-2 rounded-xl text-xs font-bold transition"
                  >
                    Book Consultation
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Patient Advice & Medical Services Accordion */}
      <section id="patient-advice" className="py-16 px-4 lg:px-8 max-w-5xl mx-auto">
        <div className="text-center space-y-2 mb-10">
          <span className="text-xs font-mono text-teal-400 uppercase tracking-widest">Medical Guidance</span>
          <h2 className="text-2xl md:text-4xl font-extrabold text-white">
            Patient Advice & Clinical Protocols
          </h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Essential pre-appointment instructions, emergency guidelines, and health screening recommendations.
          </p>
        </div>

        <div className="space-y-4">
          {PATIENT_ADVICE.map((item, idx) => {
            const isOpen = openAccordion === idx;
            return (
              <div
                key={item.id}
                className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden transition"
              >
                <button
                  onClick={() => setOpenAccordion(isOpen ? -1 : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 focus:outline-none hover:bg-slate-850 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-teal-400 tracking-wider block">
                        {item.category}
                      </span>
                      <h4 className="text-base font-bold text-white">{item.title}</h4>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 transition-transform duration-300 shrink-0 ${
                      isOpen ? 'rotate-180 text-teal-400' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-2 text-sm text-slate-300 leading-relaxed border-t border-slate-800/80 bg-slate-950/40">
                    <p>{item.content}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-12 px-4 lg:px-8 mt-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-teal-400" />
              <span className="font-bold text-lg text-white">ApexCare</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Providing standard-setting multi-specialty care with state-of-the-art medical technology.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3">Quick Navigation</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#doctors" className="hover:text-teal-300 transition">Find a Doctor</a></li>
              <li><a href="#specialties" className="hover:text-teal-300 transition">Clinical Specialties</a></li>
              <li><a href="#patient-advice" className="hover:text-teal-300 transition">Patient Portal & Advice</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3">Emergency Contact</h4>
            <div className="space-y-2 text-xs text-slate-400 font-mono">
              <p>Hotline: 1-800-555-0199</p>
              <p>ER Location: Gate 4, Apex Medical Campus</p>
              <p>Email: emergency@apexcare.org</p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3">Hospital Hours</h4>
            <div className="space-y-1 text-xs text-slate-400 font-mono">
              <p>Emergency Department: 24/7/365</p>
              <p>Outpatient Clinics: Mon-Sat 8AM - 8PM</p>
              <p>Pharmacy: Open 24 Hours</p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-slate-900 mt-8 pt-6 text-center text-xs text-slate-500 font-mono">
          © 2026 ApexCare Medical Center. All rights reserved. Self-contained React Showcase Template.
        </div>
      </footer>

      {/* Appointment Booking Modal */}
      {bookingOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-teal-500/30 rounded-3xl max-w-xl w-full p-6 md:p-8 relative shadow-2xl text-white">
            <button
              onClick={() => setBookingOpen(false)}
              className="absolute top-5 right-5 p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {!bookingSuccess ? (
              <div>
                <div className="mb-6">
                  <span className="text-xs font-mono text-teal-400 uppercase tracking-widest">Step {bookingStep} of 2</span>
                  <h3 className="text-xl font-bold text-white">Schedule Appointment</h3>
                </div>

                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  {bookingStep === 1 && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Select Physician</label>
                        <select
                          value={bookingData.doctorId}
                          onChange={(e) =>
                            setBookingData({ ...bookingData, doctorId: e.target.value })
                          }
                          className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-teal-400"
                        >
                          {DOCTORS.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} — {d.specialty} ({d.consultationFee})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">Date</label>
                          <input
                            type="date"
                            required
                            value={bookingData.date}
                            onChange={(e) => setBookingData({ ...bookingData, date: e.target.value })}
                            className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-teal-400"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">Time Slot</label>
                          <select
                            value={bookingData.timeSlot}
                            onChange={(e) => setBookingData({ ...bookingData, timeSlot: e.target.value })}
                            className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-teal-400"
                          >
                            {selectedDoctorObj.availableSlots.map((slot) => (
                              <option key={slot} value={slot}>
                                {slot}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setBookingStep(2)}
                        className="w-full bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold py-3 rounded-xl transition text-sm flex items-center justify-center gap-2 mt-4"
                      >
                        Next: Patient Details <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {bookingStep === 2 && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Patient Full Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. John Doe"
                          value={bookingData.patientName}
                          onChange={(e) => setBookingData({ ...bookingData, patientName: e.target.value })}
                          className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-teal-400"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
                          <input
                            type="tel"
                            required
                            placeholder="+1 (555) 000-0000"
                            value={bookingData.patientPhone}
                            onChange={(e) => setBookingData({ ...bookingData, patientPhone: e.target.value })}
                            className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-teal-400"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">Insurance Provider</label>
                          <select
                            value={bookingData.insuranceProvider}
                            onChange={(e) =>
                              setBookingData({ ...bookingData, insuranceProvider: e.target.value })
                            }
                            className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-teal-400"
                          >
                            <option value="BlueCross Shield">BlueCross Shield</option>
                            <option value="Aetna Healthcare">Aetna Healthcare</option>
                            <option value="Cigna Health">Cigna Health</option>
                            <option value="UnitedHealth">UnitedHealth</option>
                            <option value="Self Pay">Self Pay / Cash</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pt-4">
                        <button
                          type="button"
                          onClick={() => setBookingStep(1)}
                          className="w-1/3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-3 rounded-xl text-sm transition"
                        >
                          Back
                        </button>
                        <button
                          type="submit"
                          className="w-2/3 bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold py-3 rounded-xl text-sm transition shadow-lg shadow-teal-400/20"
                        >
                          Confirm & Book Appointment
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              </div>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center mx-auto border border-teal-500/40">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-extrabold text-white">Appointment Confirmed!</h3>
                <p className="text-slate-300 text-sm max-w-md mx-auto">
                  Your appointment with <span className="text-teal-300 font-bold">{selectedDoctorObj.name}</span> is scheduled for{' '}
                  <span className="font-mono text-white">{bookingData.date}</span> at{' '}
                  <span className="font-mono text-white">{bookingData.timeSlot}</span>.
                </p>

                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-left font-mono text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Reference ID:</span>
                    <span className="text-teal-300 font-bold">{bookingRef}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Patient:</span>
                    <span className="text-white">{bookingData.patientName || 'Valued Patient'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Insurance:</span>
                    <span className="text-white">{bookingData.insuranceProvider}</span>
                  </div>
                </div>

                <button
                  onClick={() => setBookingOpen(false)}
                  className="w-full bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold py-3 rounded-xl text-sm transition"
                >
                  Close & Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Emergency Alert Modal Triggered by Header */}
      {emergencyModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-red-500/40 rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl relative">
            <button
              onClick={() => setEmergencyModal(false)}
              className="absolute top-4 right-4 p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="w-14 h-14 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center mx-auto border border-red-500/40 animate-pulse">
              <Ambulance className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-white">Emergency Dispatch Activated</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              If you or someone around you is experiencing life-threatening symptoms (chest pain, severe bleeding, breathing difficulty), call our 24/7 hotline directly or dial 911 immediately.
            </p>
            <a
              href="tel:18005550199"
              className="block w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl text-sm transition shadow-lg shadow-red-600/30"
            >
              Call Hotline: 1-800-555-0199
            </a>
            <button
              onClick={() => setEmergencyModal(false)}
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2.5 rounded-xl text-xs transition"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
