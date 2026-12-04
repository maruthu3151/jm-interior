import { usePageTitle } from '../hooks/usePageTitle';

export function PrivacyPolicyPage() {
  usePageTitle('Privacy Policy');
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 animate-fade-in">
      <h1 className="font-serif text-4xl font-semibold text-[#2C2520]">Privacy Policy</h1>
      <p className="mt-2 text-xs text-[#6E655E]">Last updated: {new Date().toLocaleDateString('en-IN')}</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#2C2520]/90">
        <section>
          <h2 className="font-serif text-2xl font-semibold text-[#2C2520]">1. Information We Collect</h2>
          <p className="mt-2 text-[#6E655E]">
            When you register via mobile OTP, book an interior consultation, or submit an enquiry,
            JM INTERIOR collects your name, verified mobile number, email address, city/state, and
            project requirements solely to deliver our interior design services.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-semibold text-[#2C2520]">2. How We Use & Protect Data</h2>
          <p className="mt-2 text-[#6E655E]">
            Your personal contact details and appointment records are stored securely in Google
            Cloud Firestore with strict role-based security rules. We never sell, rent, or
            publicly expose client phone numbers, email addresses, or private profile data.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-semibold text-[#2C2520]">3. Data Retention & Deletion</h2>
          <p className="mt-2 text-[#6E655E]">
            Client profiles and appointment history are retained as long as your account is active
            or as required for project warranty and statutory records. You may request account or
            data deletion by contacting us via the Contact page or WhatsApp at +91 73585 49554.
          </p>
        </section>
      </div>
    </div>
  );
}
