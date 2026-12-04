import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, MapPin, MessageCircle, Phone, Send, AlertCircle, CheckCircle2 } from 'lucide-react';
import { usePageTitle } from '../hooks/usePageTitle';
import { apiRequest } from '../services/api';
import { getWhatsAppUrl } from '../utils/constants';

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(8, 'Please enter a valid phone number'),
  subject: z.string().min(3, 'Please enter a subject'),
  message: z.string().min(10, 'Please enter at least 10 characters'),
});

type ContactForm = z.infer<typeof contactSchema>;

export function ContactPage() {
  usePageTitle('Contact Us', 'Get in touch with JM INTERIOR for interior design enquiries across Tamil Nadu, Bengaluru, and Kerala.');
  const [result, setResult] = useState<{ type: 'success' | 'warning' | 'error'; text: string } | null>(
    null
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
  });

  async function onSubmit(data: ContactForm) {
    setResult(null);
    try {
      const res = await apiRequest<{ emailSent: boolean; message: string }>(
        '/public/enquiries',
        {
          method: 'POST',
          body: JSON.stringify(data),
        }
      );
      if (res.emailSent) {
        setResult({ type: 'success', text: res.message });
        reset();
      } else {
        setResult({ type: 'warning', text: res.message });
        reset();
      }
    } catch (err) {
      setResult({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to submit enquiry. Please try WhatsApp.',
      });
    }
  }

  return (
    <div className="animate-fade-in">
      <section className="border-b border-[#E6DDD0] bg-[#F2EDE4]/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6F47]">Connect</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#2C2520] sm:text-5xl">
            Contact JM INTERIOR
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#6E655E]">
            Have a floor plan or renovation idea? Send us an email enquiry or chat directly on
            WhatsApp.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Contact Details */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#E6DDD0] bg-white p-7 space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#2C2520]">Direct Channels</h2>

              <div className="flex items-start gap-3.5">
                <Phone className="h-5 w-5 text-[#8B6F47] mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#2C2520]">Phone</p>
                  <a href="tel:+917358549554" className="text-sm text-[#6E655E] hover:text-[#8B6F47]">
                    +91 73585 49554
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="h-5 w-5 text-[#8B6F47] mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#2C2520]">Email</p>
                  <p className="text-sm text-[#6E655E]">Enquire using the form (Gmail configurable in backend)</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin className="h-5 w-5 text-[#8B6F47] mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#2C2520]">Service Locations</p>
                  <p className="text-sm text-[#6E655E]">
                    Tamil Nadu • Bengaluru (Karnataka) • Kerala
                  </p>
                </div>
              </div>

              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3 text-sm font-semibold text-white hover:bg-[#1ebe57] transition-colors"
              >
                <MessageCircle className="h-5 w-5" />
                Chat on WhatsApp (+91 7358549554)
              </a>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E6DDD0] bg-white p-7 sm:p-8 shadow-sm">
              <h2 className="font-serif text-2xl font-semibold text-[#2C2520] mb-5">
                Send an Email Enquiry
              </h2>

              {result && (
                <div
                  className={`mb-5 flex items-start gap-2.5 rounded-xl border p-4 text-xs ${
                    result.type === 'success'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : result.type === 'warning'
                      ? 'border-amber-300 bg-amber-50 text-amber-900'
                      : 'border-rose-300 bg-rose-50 text-rose-900'
                  }`}
                >
                  {result.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  )}
                  <span>{result.text}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2520] mb-1">
                      Full Name *
                    </label>
                    <input
                      {...register('name')}
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
                      placeholder="Your name"
                    />
                    {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2520] mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      {...register('email')}
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
                      placeholder="you@example.com"
                    />
                    {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2520] mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      {...register('phone')}
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
                      placeholder="+91 98765 43210"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2520] mb-1">
                      Subject *
                    </label>
                    <input
                      {...register('subject')}
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
                      placeholder="Modular kitchen / Full home interior"
                    />
                    {errors.subject && <p className="mt-1 text-xs text-rose-600">{errors.subject.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2C2520] mb-1">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    {...register('message')}
                    className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
                    placeholder="Share your location, property type, and timeline..."
                  />
                  {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#8B6F47] px-6 py-3 text-sm font-semibold text-white hover:bg-[#5C472B] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {isSubmitting ? 'Sending...' : 'Send Enquiry'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
