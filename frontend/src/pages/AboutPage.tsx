import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Compass, HeartHandshake, Shield, Sparkles } from 'lucide-react';
import { usePageTitle } from '../hooks/usePageTitle';
import { fetchSiteSettings } from '../services/dataService';
import type { SiteSettings } from '../types';
import { DEFAULT_SITE_SETTINGS } from '../utils/demoData';

export function AboutPage() {
  usePageTitle('About Us', 'Learn about JM INTERIOR — our vision, mission, craftsmanship, and interior design philosophy.');
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    fetchSiteSettings().then(setSettings);
  }, []);

  return (
    <div className="animate-fade-in">
      <section className="border-b border-[#E6DDD0] bg-[#F2EDE4]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6F47]">
            About {settings.businessName}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#2C2520] sm:text-5xl">
            Designing Warm, Enduring Spaces
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#6E655E]">
            {settings.aboutIntro}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E6DDD0] bg-white p-8 shadow-sm">
            <Sparkles className="h-7 w-7 text-[#8B6F47] mb-3" />
            <h2 className="font-serif text-2xl font-semibold text-[#2C2520]">Our Vision</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#6E655E]">{settings.vision}</p>
          </div>
          <div className="rounded-2xl border border-[#E6DDD0] bg-white p-8 shadow-sm">
            <Compass className="h-7 w-7 text-[#8B6F47] mb-3" />
            <h2 className="font-serif text-2xl font-semibold text-[#2C2520]">Our Mission</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#6E655E]">{settings.mission}</p>
          </div>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#E6DDD0] bg-[#FAF8F5] p-7">
            <Award className="h-6 w-6 text-[#8B6F47] mb-3" />
            <h3 className="font-serif text-xl font-semibold text-[#2C2520]">Our Work Approach</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#6E655E]">{settings.workApproach}</p>
          </div>
          <div className="rounded-2xl border border-[#E6DDD0] bg-[#FAF8F5] p-7">
            <Shield className="h-6 w-6 text-[#8B6F47] mb-3" />
            <h3 className="font-serif text-xl font-semibold text-[#2C2520]">Quality & Materials</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#6E655E]">{settings.qualityPromise}</p>
          </div>
          <div className="rounded-2xl border border-[#E6DDD0] bg-[#FAF8F5] p-7">
            <HeartHandshake className="h-6 w-6 text-[#8B6F47] mb-3" />
            <h3 className="font-serif text-xl font-semibold text-[#2C2520]">Customer Satisfaction</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#6E655E]">
              Dedicated project supervision, milestone-based updates, and post-handover support ensure
              every client enjoys a stress-free experience.
            </p>
          </div>
        </div>

        <div className="mt-14 rounded-2xl border border-[#E6DDD0] bg-white p-8 flex flex-wrap items-center justify-between gap-6">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#2C2520]">
              Planning a New Home or Renovation?
            </h3>
            <p className="mt-1 text-sm text-[#6E655E]">
              Serving {settings.serviceLocations.join(', ')} • {settings.workingHours}
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/book-appointment"
              className="inline-flex items-center gap-2 rounded-lg bg-[#8B6F47] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5C472B]"
            >
              <CheckCircle2 className="h-4 w-4" />
              Book Appointment
            </Link>
            <Link
              to="/contact"
              className="rounded-lg border border-[#E6DDD0] px-5 py-2.5 text-sm font-semibold text-[#2C2520] hover:border-[#8B6F47]"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
