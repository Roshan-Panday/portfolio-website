import React, { useState } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { X, Printer, FileText, CheckCircle2, ShieldCheck, Download, Award } from 'lucide-react';

export function DocumentGeneratorModal() {
  const { isDocGenOpen, toggleDocGenModal } = usePortfolioStore();

  const [docType, setDocType] = useState('receipt'); // 'receipt', 'handover', 'sop'
  const [clientName, setClientName] = useState('Blue Heaven Camps');
  const [invoiceNo, setInvoiceNo] = useState('RP-2026-089');
  const [projectTitle, setProjectTitle] = useState('Web Architecture & Custom CMS');
  const [amountInr, setAmountInr] = useState('15000');
  const [txnId, setTxnId] = useState('UPI-89762104593');
  const [deliveryUrl, setDeliveryUrl] = useState('https://blueheavencamps.in');
  const [date, setDate] = useState('2026-07-27');

  if (!isDocGenOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="doc-modal" className="fixed inset-0 z-[99998] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-2xl animate-in fade-in duration-200 overflow-y-auto">
      
      {/* Container */}
      <div className="relative w-full max-w-4xl bg-[#0a0a1a] border border-[#00d4ff]/40 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,212,255,0.3)] my-6">
        
        {/* Close Button */}
        <button
          onClick={() => toggleDocGenModal(false)}
          className="absolute top-4 right-4 z-30 p-2.5 rounded-full bg-black/60 hover:bg-[#ff006e] text-white border border-white/20 transition-colors cursor-pointer print:hidden"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header Controls (Hidden on Print) */}
        <div className="p-6 bg-[#020209] border-b border-white/10 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6 text-[#00d4ff]" />
            <div className="text-left">
              <h3 className="text-lg font-bold text-white font-sans">Document & Invoice Automation Generator</h3>
              <p className="text-xs font-mono text-gray-400">Generate print-ready invoices, handover slips & SOPs with verified stamp</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00d4ff] to-[#0066ff] text-white font-bold text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(0,212,255,0.4)] flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Export PDF</span>
            </button>
          </div>
        </div>

        {/* Form Inputs Controls (Hidden on Print) */}
        <div className="p-6 bg-white/5 border-b border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left print:hidden">
          <div>
            <label className="text-xs font-mono text-gray-400 block mb-1">Document Type:</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#020209] border border-white/15 text-white font-mono text-xs focus:outline-none"
            >
              <option value="receipt">Official Payment Receipt</option>
              <option value="handover">Project Handover Slip</option>
              <option value="sop">Client SOP & Operational Guide</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-mono text-gray-400 block mb-1">Client Name / Business:</label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#020209] border border-white/15 text-white font-mono text-xs focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-mono text-gray-400 block mb-1">Amount (INR ₹):</label>
            <input
              type="text"
              value={amountInr}
              onChange={(e) => setAmountInr(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#020209] border border-white/15 text-white font-mono text-xs focus:outline-none"
            />
          </div>
        </div>

        {/* PRINTABLE DOCUMENT AREA */}
        <div id="print-area" className="p-8 sm:p-12 bg-white text-black text-left space-y-8 font-sans max-h-[60vh] overflow-y-auto print:max-h-none print:overflow-visible">
          
          {/* Header Branding */}
          <div className="flex justify-between items-start border-b-2 border-black pb-6">
            <div>
              <h1 className="text-2xl font-extrabold tracking-wider uppercase text-black">ROSHAN PANDAY</h1>
              <p className="text-xs font-mono text-gray-700">System Architect & Full-Stack Developer</p>
              <p className="text-xs font-mono text-gray-700">Email: pandayroshan99@gmail.com | Tel: +91 8700105930</p>
            </div>

            <div className="text-right font-mono text-xs">
              <div className="font-bold text-sm text-black">DOC NO: {invoiceNo}</div>
              <div className="text-gray-600">DATE: {date}</div>
              <div className="text-gray-600 uppercase">TYPE: {docType.toUpperCase()}</div>
            </div>
          </div>

          {/* Client & Project Specs */}
          <div className="grid grid-cols-2 gap-6 bg-gray-50 p-4 rounded-xl border border-gray-200 text-xs font-mono">
            <div>
              <span className="text-gray-500 uppercase block font-bold">ISSUED TO CLIENT:</span>
              <div className="text-sm font-bold text-black pt-1">{clientName}</div>
            </div>

            <div>
              <span className="text-gray-500 uppercase block font-bold">PROJECT SPECIFICATION:</span>
              <div className="text-sm font-bold text-black pt-1">{projectTitle}</div>
            </div>
          </div>

          {/* Itemized Line Table */}
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-black font-mono font-bold text-gray-800">
                <th className="py-2">ITEM DESCRIPTION</th>
                <th className="py-2">SPEC / DELIVERABLE</th>
                <th className="py-2 text-right">AMOUNT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr>
                <td className="py-3 font-semibold">{projectTitle}</td>
                <td className="py-3 text-gray-600">Custom responsive architecture, mobile optimization, SEO setup</td>
                <td className="py-3 text-right font-mono font-bold">₹{parseInt(amountInr || 0).toLocaleString('en-IN')}</td>
              </tr>
              <tr>
                <td className="py-3 font-semibold">100% IP Code Ownership Transfer</td>
                <td className="py-3 text-gray-600">Full source code repository handover & database schema</td>
                <td className="py-3 text-right font-mono text-gray-600">INCLUDED</td>
              </tr>
            </tbody>
          </table>

          {/* Totals & Official Verified Digital Stamp */}
          <div className="flex items-center justify-between border-t-2 border-black pt-6">
            
            {/* VERIFIED DIGITAL STAMP */}
            <div className="p-3 border-2 border-emerald-600 rounded-xl bg-emerald-50 text-emerald-800 font-mono text-[11px] font-extrabold tracking-widest uppercase flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              <div>
                <div>OFFICIAL VERIFIED STAMP</div>
                <div className="text-[9px] font-normal text-emerald-700">PAYMENT RECEIVED & DELIVERED BY ROSHAN PANDAY</div>
              </div>
            </div>

            <div className="text-right font-mono">
              <span className="text-xs text-gray-500 block uppercase">TOTAL AMOUNT SETTLED:</span>
              <span className="text-2xl font-extrabold text-black">
                ₹{parseInt(amountInr || 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Footer Terms */}
          <div className="text-[10px] text-gray-500 font-mono text-center pt-4 border-t border-gray-200">
            This document serves as an official technical invoice & project sign-off issued by Roshan Panday.
          </div>

        </div>

      </div>
    </div>
  );
}
