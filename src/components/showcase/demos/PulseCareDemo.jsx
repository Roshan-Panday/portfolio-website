import React, { useState, useMemo } from 'react';
import {
  Stethoscope,
  Video,
  MapPin,
  Calendar,
  Clock,
  Printer,
  Copy,
  Check,
  AlertCircle,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useDemoStorage, copyText } from '../DemoStageShell';

const DOCTORS = [
  { id: 'dr-rao', name: 'Dr. Ananya Rao, MD', dept: 'General', exp: '11 yrs', langs: ['English', 'Hindi', 'Kannada'], fee: 750, nextSlot: '10:30' },
  { id: 'dr-mehta', name: 'Dr. Rohan Mehta, MDS', dept: 'Dental', exp: '9 yrs', langs: ['English', 'Hindi', 'Gujarati'], fee: 900, nextSlot: '11:30' },
  { id: 'dr-kapoor', name: 'Dr. Rhea Kapoor, DDVL', dept: 'Derma', exp: '8 yrs', langs: ['English', 'Hindi', 'Punjabi'], fee: 1100, nextSlot: '14:00' },
  { id: 'dr-iyer', name: 'Siddharth Iyer, MPT', dept: 'Physio', exp: '10 yrs', langs: ['English', 'Tamil', 'Hindi'], fee: 850, nextSlot: '15:30' },
  { id: 'ca-verma', name: 'Adv. Priya Verma, CA/LLB', dept: 'Legal/Tax Desk', exp: '13 yrs', langs: ['English', 'Hindi'], fee: 1500, nextSlot: '16:30' },
];

const TIME_SLOTS = ['09:30', '10:30', '11:30', '12:30', '14:00', '15:30', '16:30', '17:30'];

function getDefaultClinicDate() {
  return new Date().toISOString().slice(0, 10);
}

export function PulseCareDemo() {
  const todayIso = useMemo(getDefaultClinicDate, []);
  const [deptFilter, setDeptFilter] = useState('All');
  const [doctorId, setDoctorId] = useDemoStorage('pulsecare_doc', DOCTORS[0].id);
  const [visitMode, setVisitMode] = useDemoStorage('pulsecare_mode', 'In-Person'); // 'In-Person' | 'Video'
  const [date, setDate] = useDemoStorage('pulsecare_date', todayIso);
  const [selectedSlot, setSelectedSlot] = useDemoStorage('pulsecare_slot', '10:30');

  const [patientName, setPatientName] = useState('');
  const [symptomsNote, setSymptomsNote] = useState('');
  const [err, setErr] = useState('');

  const [tokens, setTokens] = useDemoStorage('pulsecare_tokens', () => [
    {
      tokenNumber: 13,
      ref: 'PC-1013',
      doctorId: 'dr-rao',
      doctorName: 'Dr. Ananya Rao, MD',
      dept: 'General',
      visitMode: 'In-Person',
      date: todayIso,
      slot: '09:30',
      fee: 750,
      patientName: 'R. Deshmukh',
      symptoms: 'Seasonal fever and throat irritation',
      aheadCount: 2,
      waitMins: 12,
    },
  ]);
  const [rescheduleRef, setRescheduleRef] = useState(null);
  const [copiedRef, setCopiedRef] = useState('');

  const filteredDocs = useMemo(() => {
    if (deptFilter === 'All') return DOCTORS;
    return DOCTORS.filter((d) => d.dept === deptFilter);
  }, [deptFilter]);

  const activeDoc = useMemo(
    () => DOCTORS.find((d) => d.id === doctorId) || DOCTORS[0],
    [doctorId]
  );

  const bookedSlotsForDoc = useMemo(() => {
    return new Set(
      tokens
        .filter((t) => t.doctorId === activeDoc.id && t.date === date && t.ref !== rescheduleRef)
        .map((t) => t.slot)
    );
  }, [tokens, activeDoc.id, date, rescheduleRef]);

  const isDateInPast = date < todayIso;

  const handleBookToken = (e) => {
    e.preventDefault();
    if (!date || isDateInPast) {
      setErr('Please choose today or an upcoming date.');
      return;
    }
    if (bookedSlotsForDoc.has(selectedSlot)) {
      setErr(`Slot ${selectedSlot} with ${activeDoc.name} is already booked. Pick another time.`);
      return;
    }
    if (!rescheduleRef) {
      if (!patientName.trim()) {
        setErr('Enter patient or client full name.');
        return;
      }
      if (symptomsNote.trim().length < 8) {
        setErr('Enter a brief symptoms or consultation note (at least 8 characters).');
        return;
      }
    }

    setErr('');
    if (rescheduleRef) {
      setTokens((prev) =>
        prev.map((t) =>
          t.ref === rescheduleRef
            ? {
                ...t,
                doctorId: activeDoc.id,
                doctorName: activeDoc.name,
                dept: activeDoc.dept,
                visitMode,
                date,
                slot: selectedSlot,
                fee: activeDoc.fee,
              }
            : t
        )
      );
      setRescheduleRef(null);
      return;
    }

    const nextNum =
      tokens.length > 0 ? Math.max(...tokens.map((t) => t.tokenNumber)) + 1 : 14;
    const aheadCount = Math.max(1, (tokens.length % 4) + 1);
    const newToken = {
      tokenNumber: nextNum,
      ref: `PC-${1000 + nextNum}`,
      doctorId: activeDoc.id,
      doctorName: activeDoc.name,
      dept: activeDoc.dept,
      visitMode,
      date,
      slot: selectedSlot,
      fee: activeDoc.fee,
      patientName: patientName.trim(),
      symptoms: symptomsNote.trim(),
      aheadCount,
      waitMins: aheadCount * 6,
    };
    setTokens((prev) => [newToken, ...prev]);
    setPatientName('');
    setSymptomsNote('');
  };

  const handleCopySlip = async (t) => {
    const txt = `PULSECARE CLINIC & DESK — TOKEN SLIP\nToken #${t.tokenNumber} (${t.ref})\nPatient: ${t.patientName}\nSpecialist: ${t.doctorName} (${t.dept})\nMode: ${t.visitMode} | ${t.date} at ${t.slot}\nEst. Wait: ~${t.waitMins} mins (${t.aheadCount} ahead)\nFee: ₹${t.fee}`;
    const ok = await copyText(txt);
    if (ok) {
      setCopiedRef(t.ref);
      setTimeout(() => setCopiedRef(''), 2000);
    }
  };

  const latestToken = tokens[0] || null;

  return (
    <div
      className="demo-pulsecare min-h-full w-full overflow-x-hidden pb-12"
      style={{
        backgroundColor: '#F1F5F9',
        color: '#132A4A',
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      {/* Daylight Corporate Trust Header */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shrink-0">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#0F766E] font-bold">
              NABH Verified · Clinic &amp; Advisory Desk
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#132A4A]">
              PulseCare Medical &amp; Counsel
            </h1>
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
          {[
            { id: 'In-Person', icon: MapPin },
            { id: 'Video', icon: Video },
          ].map((m) => {
            const Icon = m.icon;
            const active = visitMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setVisitMode(m.id)}
                className="min-h-[38px] px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? '#132A4A' : 'transparent',
                  color: active ? '#FFFFFF' : '#475569',
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.id}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Department Filter & Doctor/Advisor Directory */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {['All', 'General', 'Dental', 'Derma', 'Physio', 'Legal/Tax Desk'].map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setDeptFilter(dept)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-bold whitespace-nowrap cursor-pointer shrink-0"
                style={{
                  backgroundColor: deptFilter === dept ? '#0F766E' : '#FFFFFF',
                  color: deptFilter === dept ? '#FFFFFF' : '#132A4A',
                  borderColor: deptFilter === dept ? '#0F766E' : '#CBD5E1',
                }}
              >
                {dept}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredDocs.map((doc) => {
              const active = doc.id === activeDoc.id;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setDoctorId(doc.id)}
                  className="w-full p-4 rounded-2xl border bg-white text-left transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{
                    borderColor: active ? '#0F766E' : '#E2E8F0',
                    boxShadow: active ? '0 0 0 2px rgba(15, 118, 110, 0.2)' : 'none',
                  }}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] text-[#132A4A] text-[10px] font-bold uppercase">
                        {doc.dept}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">{doc.exp} exp</span>
                    </div>
                    <h2 className="font-extrabold text-base text-[#132A4A]">{doc.name}</h2>
                    <div className="flex flex-wrap gap-1.5">
                      {doc.langs.map((l) => (
                        <span key={l} className="px-2 py-0.5 rounded bg-slate-100 text-[10.5px] text-slate-700 font-medium">
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="sm:text-right space-y-1 shrink-0">
                    <div className="text-base font-extrabold text-[#132A4A]">₹{doc.fee}</div>
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#0F766E] text-[11px] font-bold">
                      <Clock className="w-3 h-3" /> Next: {doc.nextSlot}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Slot Picker, Symptom Form & Live Queue Token Tracker */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h3 className="text-base font-extrabold">
                {rescheduleRef ? `Reschedule ${rescheduleRef}` : `Book with ${activeDoc.name}`}
              </h3>
              {rescheduleRef && (
                <button type="button" onClick={() => setRescheduleRef(null)} className="text-xs underline cursor-pointer">
                  Cancel Edit
                </button>
              )}
            </div>

            <label className="block space-y-1 text-xs">
              <span className="font-bold flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-[#0F766E]" /> Consultation Date</span>
              <input
                type="date"
                value={date}
                min={todayIso}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[42px] px-3 border border-slate-300 rounded-xl bg-slate-50"
              />
            </label>

            <div className="space-y-1.5">
              <span className="text-xs font-bold block">Select Time Slot</span>
              <div className="grid grid-cols-4 gap-1.5">
                {TIME_SLOTS.map((sl) => {
                  const taken = bookedSlotsForDoc.has(sl);
                  const active = selectedSlot === sl;
                  return (
                    <button
                      key={sl}
                      type="button"
                      disabled={taken}
                      onClick={() => setSelectedSlot(sl)}
                      className="min-h-[38px] px-2 py-1 rounded-xl border text-xs font-mono font-bold cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                      style={{
                        backgroundColor: taken ? '#E2E8F0' : active ? '#132A4A' : '#FFFFFF',
                        color: taken ? '#64748B' : active ? '#FFFFFF' : '#132A4A',
                        borderColor: active ? '#132A4A' : '#CBD5E1',
                        textDecoration: taken ? 'line-through' : 'none',
                      }}
                    >
                      {sl}
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleBookToken} className="space-y-2.5 text-xs">
              {!rescheduleRef && (
                <>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Patient / Client Full Name"
                    className="w-full min-h-[44px] px-3 border border-slate-300 rounded-xl bg-slate-50"
                  />
                  <textarea
                    rows={2}
                    value={symptomsNote}
                    onChange={(e) => setSymptomsNote(e.target.value)}
                    placeholder="Brief symptoms or consultation topic (min 8 chars)"
                    className="w-full p-3 border border-slate-300 rounded-xl bg-slate-50 resize-none"
                  />
                </>
              )}
              {err && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{err}</span>
                </div>
              )}
              <button
                type="submit"
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0d625b] text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
              >
                {rescheduleRef ? 'Confirm New Slot' : `Issue Queue Token · ₹${activeDoc.fee}`}
              </button>
            </form>
          </div>

          {/* Live Queue Token Tracker */}
          {latestToken && (
            <div className="p-4 rounded-2xl border-2 border-[#0F766E] bg-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase font-bold text-[#0F766E]">
                  Live Queue Token Tracker
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#132A4A] text-white font-mono text-xs font-extrabold">
                  Token #{latestToken.tokenNumber}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase">Patients Ahead</span>
                  <strong className="text-sm">{latestToken.aheadCount} in queue</strong>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase">Est. Wait</span>
                  <strong className="text-sm text-[#0F766E]">~{latestToken.waitMins} mins</strong>
                </div>
              </div>

              <div className="text-xs text-slate-700 space-y-0.5">
                <div><strong>{latestToken.patientName}</strong> · {latestToken.visitMode}</div>
                <div>{latestToken.doctorName} · {latestToken.date} at {latestToken.slot}</div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[36px] px-3 py-1 rounded-lg bg-[#132A4A] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Slip
                </button>
                <button
                  type="button"
                  onClick={() => handleCopySlip(latestToken)}
                  className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedRef === latestToken.ref ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedRef === latestToken.ref ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRescheduleRef(latestToken.ref);
                    setDoctorId(latestToken.doctorId);
                    setDate(latestToken.date);
                  }}
                  className="min-h-[36px] px-3 py-1 rounded-lg border border-[#0F766E] text-[#0F766E] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" /> Reschedule
                </button>
                <button
                  type="button"
                  onClick={() => setTokens((prev) => prev.filter((x) => x.ref !== latestToken.ref))}
                  className="min-h-[36px] px-3 py-1 rounded-lg border border-rose-200 text-rose-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer ml-auto"
                >
                  <Trash2 className="w-3 h-3" /> Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default PulseCareDemo;
