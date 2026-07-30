import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { 
  ArrowRight, 
  Check, 
  HelpCircle, 
  ShieldCheck, 
  Zap, 
  TrendingUp, 
  CheckCircle2 
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FAFAFA] pb-16 md:pb-0">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 md:pt-24 md:pb-28">
        <div className="container mx-auto max-w-[1280px] px-6 text-center">
          <h1 className="text-[36px] sm:text-[48px] font-bold text-[#1E293B] tracking-tight max-w-4xl mx-auto leading-none">
            UK Import Cost Calculations <br />
            <span className="text-[#145E36]">Calm. Transparent. Accurate.</span>
          </h1>

          <p className="mt-6 text-[16px] text-[#64748B] max-w-2xl mx-auto leading-relaxed">
            Estimate the total landed cost of importing commercial cold rooms, freezer rooms, and refrigeration equipment into the United Kingdom.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/calculator"
              className="rounded-[12px] bg-[#145E36] hover:bg-[#0E4226] px-6 h-12 inline-flex items-center text-[14px] font-semibold text-white shadow-sm transition duration-150 ease-in-out button-scale"
            >
              Estimate Import Costs
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <Link
              href="/calculator"
              className="rounded-[12px] bg-white border border-[#E5E7EB] hover:bg-[#F5F7F8] px-6 h-12 inline-flex items-center text-[14px] font-semibold text-[#1E293B] transition duration-150 ease-in-out button-scale"
            >
              Request Quote
            </Link>
          </div>

          {/* Simple Illustration representation */}
          <div className="mt-16 max-w-3xl mx-auto border border-[#E5E7EB] rounded-2xl bg-white p-2 shadow-sm">
            <div className="rounded-xl bg-[#F5F7F8] p-8 border border-[#E5E7EB]/50 flex flex-col gap-6">
              <div className="flex justify-between items-center border-b border-[#E5E7EB] pb-4">
                <span className="text-[14px] font-bold text-[#1E293B]">Cold Room Package (3m x 3m)</span>
                <span className="text-[14px] font-semibold text-[#145E36]">Base: £4,200.00</span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-left">
                <div>
                  <span className="text-[13px] text-[#64748B] block">HMRC Duty (2.2%)</span>
                  <span className="text-[16px] font-bold text-[#1E293B]">£92.40</span>
                </div>
                <div>
                  <span className="text-[13px] text-[#64748B] block">Import VAT (20%)</span>
                  <span className="text-[16px] font-bold text-[#1E293B]">£858.48</span>
                </div>
                <div>
                  <span className="text-[13px] text-[#64748B] block">Total Landed Cost</span>
                  <span className="text-[16px] font-bold text-[#16A34A]">£5,150.88</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 border-t border-[#E5E7EB] bg-white">
        <div className="container mx-auto max-w-[1280px] px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#145E36]/5 text-[#145E36]">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-[#1E293B] mb-2">Instant Calculations</h3>
                <p className="text-[#64748B] text-[14px] leading-relaxed">
                  Configure room values and shipping details to immediately compile full landed fees without delay.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#145E36]/5 text-[#145E36]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-[#1E293B] mb-2">HMRC Compliance Built-in</h3>
                <p className="text-[#64748B] text-[14px] leading-relaxed">
                  Tariff rules match official UK commodity lists automatically based on your product category selection.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#145E36]/5 text-[#145E36]">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-[#1E293B] mb-2">Cost Optimization</h3>
                <p className="text-[#64748B] text-[14px] leading-relaxed">
                  Receive recommendations on Incoterms and GSP origins to lower import tax ratios.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 border-t border-[#E5E7EB] bg-[#F5F7F8]">
        <div className="container mx-auto max-w-[1280px] px-6">
          <h2 className="text-[28px] font-bold text-[#1E293B] text-center mb-12">Simplified Four Step Valuation</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { num: '01', title: 'Product Specification', desc: 'Select cold room modules, thickness, and dimensions.' },
              { num: '02', title: 'Import Routing', desc: 'Input country of origin, transit path, and currency settings.' },
              { num: '03', title: 'HMRC Tariff Matching', desc: 'Auto-load corresponding duty percentages and documentation rules.' },
              { num: '04', title: 'Sync to ERP', desc: 'Download calculations or create draft quotes directly inside Odoo.' },
            ].map((step, idx) => (
              <div key={idx} className="p-6 rounded-xl border border-[#E5E7EB] bg-white">
                <span className="text-[22px] font-bold text-[#145E36] block mb-2">{step.num}</span>
                <h4 className="text-[14px] font-bold text-[#1E293B] mb-1.5">{step.title}</h4>
                <p className="text-[13px] text-[#64748B] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 border-t border-[#E5E7EB] bg-white">
        <div className="container mx-auto max-w-[800px] px-6">
          <h2 className="text-[28px] font-bold text-[#1E293B] text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {[
              { q: 'Is there a difference in duty between chiller and freezer rooms?', a: 'Duty depends heavily on classification codes. Insulation panels and compressor machinery fall under varying HMRC commodity categories.' },
              { q: 'What trade preference agreements apply to the UK?', a: 'European origins (like Italy or Germany) qualify for zero-tariff preferences provided you submit a GSP declaration.' },
              { q: 'Can this quote sync automatically with our sales records?', a: 'Yes. Sync leads instantly to Odoo CRM by pressing "Submit to Odoo" inside the calculator panel.' },
            ].map((faq, idx) => (
              <div key={idx} className="pb-6 border-b border-[#E5E7EB]">
                <h4 className="text-[16px] font-bold text-[#1E293B] mb-2 flex items-center gap-2">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#145E36]" />
                  {faq.q}
                </h4>
                <p className="text-[14px] text-[#64748B] leading-relaxed pl-6.5">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-[#E5E7EB] bg-white py-8 text-center text-[13px] text-[#64748B]">
        <p>© 2026 Coldco Group Landed Cost Estimator. Professional refrigeration import services.</p>
      </footer>
    </div>
  );
}
