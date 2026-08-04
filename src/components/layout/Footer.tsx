'use client';

import React from 'react';
import { COMPANY_INFO } from '@/lib/company-info';
import { MapPin, Phone, Mail, Globe, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white pt-8 pb-12 text-xs text-slate-600">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 border-b border-slate-100">
          {/* Company Brand & Address */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src={COMPANY_INFO.logoUrl}
                alt={COMPANY_INFO.name}
                className="h-8 w-auto object-contain"
              />
              <span className="font-extrabold text-slate-900 text-sm tracking-tight">{COMPANY_INFO.name}</span>
            </div>
            <div className="flex items-start gap-2 text-slate-600">
              <MapPin className="h-4 w-4 text-[#145E36] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-800">{COMPANY_INFO.address.unit}, {COMPANY_INFO.address.estate}</p>
                <p>{COMPANY_INFO.address.street}, {COMPANY_INFO.address.city}, {COMPANY_INFO.address.postcode}</p>
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="space-y-2">
            <h4 className="font-extrabold uppercase tracking-wider text-[#145E36] text-[11px]">Direct Contact</h4>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                <span className="font-medium text-slate-800">{COMPANY_INFO.contact.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                <a href={`mailto:${COMPANY_INFO.contact.salesEmail}`} className="text-[#145E36] hover:underline font-semibold">
                  {COMPANY_INFO.contact.salesEmail}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-slate-400" />
                <a href={COMPANY_INFO.contact.website} target="_blank" rel="noreferrer" className="text-slate-600 hover:text-[#145E36]">
                  {COMPANY_INFO.contact.website}
                </a>
              </div>
            </div>
          </div>

          {/* Registration & Accreditation */}
          <div className="space-y-2">
            <h4 className="font-extrabold uppercase tracking-wider text-[#145E36] text-[11px]">Company Registration</h4>
            <p className="text-slate-600 font-medium">
              VAT Reg: <strong className="text-slate-800">{COMPANY_INFO.registration.vatNumber}</strong>
            </p>
            <p className="text-slate-600 font-medium">
              Company Reg: <strong className="text-slate-800">{COMPANY_INFO.registration.regNumber}</strong>
            </p>
            <div className="pt-1 flex items-center gap-1.5 text-[11px] text-emerald-800 font-bold">
              <ShieldCheck className="h-4 w-4 text-[#145E36]" />
              <span>F-Gas Certified Commercial Refrigeration Engineer Suite</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} {COMPANY_INFO.name}. All rights reserved.</p>
          <p className="font-mono">Unit 10, Woodhouse Mill Industrial Estate, Retford Road, Sheffield, S13 9WH</p>
        </div>
      </div>
    </footer>
  );
}
