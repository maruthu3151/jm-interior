import { usePageTitle } from '../hooks/usePageTitle';

export function TermsPage() {
  usePageTitle('Terms & Conditions');
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 animate-fade-in">
      <h1 className="font-serif text-4xl font-semibold text-[#2C2520]">Terms & Conditions</h1>
      <p className="mt-2 text-xs text-[#6E655E]">Last updated: {new Date().toLocaleDateString('en-IN')}</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#2C2520]/90">
        <section>
          <h2 className="font-serif text-2xl font-semibold text-[#2C2520]">1. Service Coverage</h2>
          <p className="mt-2 text-[#6E655E]">
            JM INTERIOR provides on-site interior design, modular kitchen, custom furniture, and
            turnkey execution services exclusively across Tamil Nadu, Bengaluru (Karnataka), and
            Kerala.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-semibold text-[#2C2520]">2. Project Estimates & Pricing</h2>
          <p className="mt-2 text-[#6E655E]">
            Publicly listed project prices represent reference estimates (fixed, starting, or range)
            for the specified dimensions and materials. Final project quotes are confirmed after
            on-site measurement and material sign-off.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-semibold text-[#2C2520]">3. Appointments & Rescheduling</h2>
          <p className="mt-2 text-[#6E655E]">
            Consultations are subject to slot availability. Clients may cancel or request
            rescheduling through their Client Dashboard prior to the scheduled visit.
          </p>
        </section>
      </div>
    </div>
  );
}
