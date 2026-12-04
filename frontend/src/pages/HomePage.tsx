import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { usePageTitle } from '../hooks/usePageTitle';
import { fetchCategories, fetchGallery, fetchProjects, fetchSiteSettings } from '../services/dataService';
import type { Category, GalleryItem, Project, SiteSettings } from '../types';
import { DEFAULT_SITE_SETTINGS, DEMO_ALBUMS, TESTIMONIALS } from '../utils/demoData';
import { ProjectCard } from '../components/ProjectCard';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';

export function HomePage() {
  usePageTitle('Bespoke Interior Design & Modular Kitchens');
  const [projects, setProjects] = useState<Project[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    fetchProjects().then(({ projects: p, isDemoFallback }) => {
      setProjects(p.slice(0, 3));
      setIsDemo(isDemoFallback);
    });
    fetchGallery().then(({ items }) => setGallery(items.slice(0, 4)));
    fetchCategories().then(setCategories);
    fetchSiteSettings().then(setSettings);
  }, []);

  const sampleAlbum = DEMO_ALBUMS['demo-modular-kitchen-chennai'];

  return (
    <div className="animate-fade-in">
      {/* 1-6. Hero Section */}
      <section className="relative overflow-hidden bg-[#2C2520] text-[#FAF8F5]">
        <img
          src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1800&q=80"
          alt="Luxury warm interior living room designed by JM INTERIOR"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2C2520]/90 via-[#2C2520]/70 to-[#2C2520]/30" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="max-w-2xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C4A47C]/40 bg-[#FAF8F5]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#E6DDD0] backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#C4A47C]" />
              JM INTERIOR STUDIO
            </span>
            <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              {settings.tagline}
            </h1>
            <p className="text-base leading-relaxed text-[#E6DDD0] sm:text-lg">
              {settings.aboutIntro}
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 rounded-lg bg-[#8B6F47] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#C4A47C] hover:text-[#2C2520]"
              >
                View Projects
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/book-appointment"
                className="inline-flex items-center gap-2 rounded-lg border border-[#E6DDD0]/50 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                <Calendar className="h-4 w-4" />
                Book Appointment
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Featured Interior Projects */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6F47]">
              Selected Works
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2C2520] sm:text-4xl">
              Featured Interior Projects
            </h2>
            {isDemo && (
              <p className="mt-1 text-xs text-[#8B6F47]">
                Showing temporary demonstration showcase until live projects are published.
              </p>
            )}
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8B6F47] hover:text-[#5C472B]"
          >
            Explore All Projects
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.projectId} project={project} />
          ))}
        </div>
      </section>

      {/* 8. Before / After Project Showcase */}
      <section className="border-y border-[#E6DDD0] bg-[#F2EDE4]/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6F47]">
                Transformation
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#2C2520] sm:text-4xl">
                Before & After Excellence
              </h2>
              <p className="text-sm leading-relaxed text-[#6E655E]">
                Drag the slider to compare raw civil structures with our finished modular kitchens,
                living spaces, and bespoke furniture installations.
              </p>
              <Link
                to="/before-after"
                className="inline-flex items-center gap-2 rounded-lg bg-[#2C2520] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5C472B] transition-colors"
              >
                Explore All Transformations
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="lg:col-span-7">
              <BeforeAfterSlider
                beforeUrl={sampleAlbum.beforeImages[0].url}
                afterUrl={sampleAlbum.afterImages[0].url}
                beforeCaption={sampleAlbum.beforeImages[0].caption}
                afterCaption={sampleAlbum.afterImages[0].caption}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 9. Services Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6F47]">
            What We Do
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2C2520] sm:text-4xl">
            Comprehensive Interior Solutions
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.categoryId}
              to={`/projects?category=${encodeURIComponent(cat.categoryId)}`}
              className="group rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#8B6F47] hover:shadow-md"
            >
              <Compass className="h-6 w-6 text-[#8B6F47] mb-3" />
              <h3 className="font-serif text-xl font-semibold text-[#2C2520] group-hover:text-[#8B6F47]">
                {cat.categoryName}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#6E655E]">
                {cat.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 10. Gallery Preview */}
      <section className="bg-white border-y border-[#E6DDD0] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6F47]">
                Visual Inspiration
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2C2520] sm:text-4xl">
                Design Gallery
              </h2>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8B6F47] hover:text-[#5C472B]"
            >
              View Full Gallery
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {gallery.map((item) => (
              <Link
                key={item.imageId}
                to="/gallery"
                className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#F2EDE4]"
              >
                <img
                  src={item.imageURL}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex flex-col justify-end p-4 text-white">
                  <span className="text-[11px] uppercase tracking-wider text-[#E6DDD0]">
                    {item.category}
                  </span>
                  <h3 className="font-serif text-lg font-semibold">{item.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Why Choose JM INTERIOR */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6F47]">
            The JM Standard
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2C2520] sm:text-4xl">
            Why Homeowners Trust JM INTERIOR
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'Genuine Marine-Grade Materials',
              desc: 'We build with BWP/BWR plywood, HDHMR, and certified German hardware—never cutting corners on structural durability.',
            },
            {
              icon: Award,
              title: 'Transparent & Public Pricing',
              desc: 'Clear estimates upfront with detailed material specifications and zero hidden execution surprises.',
            },
            {
              icon: CheckCircle2,
              title: 'End-to-End Turnkey Delivery',
              desc: 'From 3D design and factory fabrication to on-site installation and final handover, managed by dedicated supervisors.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#E6DDD0] bg-white p-7 shadow-sm"
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#F2EDE4] text-[#8B6F47]">
                <item.icon className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#2C2520]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6E655E]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 12. Customer Reviews */}
      <section className="border-y border-[#E6DDD0] bg-[#F2EDE4]/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6F47]">
              Client Stories
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2C2520] sm:text-4xl">
              Words From Our Clients
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="flex flex-col rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm"
              >
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-[#C4A47C] text-[#C4A47C]" />
                  ))}
                </div>
                <p className="flex-1 text-sm italic leading-relaxed text-[#2C2520]">
                  “{t.quote}”
                </p>
                <div className="mt-5 border-t border-[#F2EDE4] pt-4">
                  <p className="font-semibold text-sm text-[#2C2520]">{t.name}</p>
                  <p className="text-xs text-[#6E655E]">
                    {t.project} • {t.location}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 13 & 14. Service Locations & Contact CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#2C2520] p-8 text-[#FAF8F5] sm:p-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-xl space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C4A47C]">
              <MapPin className="h-4 w-4" />
              Service Locations
            </div>
            <h2 className="font-serif text-3xl font-semibold text-white sm:text-4xl">
              Serving Tamil Nadu, Bengaluru & Kerala
            </h2>
            <p className="text-sm leading-relaxed text-[#E6DDD0]">
              Ready to transform your home, kitchen, or office? Schedule a consultation with our
              design team or send us an enquiry.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-4 lg:mt-0 shrink-0">
            <Link
              to="/book-appointment"
              className="rounded-lg bg-[#8B6F47] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#C4A47C] hover:text-[#2C2520] transition-colors"
            >
              Book Consultation
            </Link>
            <Link
              to="/contact"
              className="rounded-lg border border-[#E6DDD0]/40 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
