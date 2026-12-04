import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { getWhatsAppUrl } from '../utils/constants';

export function Footer() {
  return (
    <footer className="border-t border-[#E6DDD0] bg-[#F2EDE4] text-[#2C2520]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo imgClassName="h-11 w-11" />
            <p className="text-sm leading-relaxed text-[#6E655E]">
              Crafting bespoke residential interiors, modular kitchens, wardrobes, and custom
              furniture with enduring materials and transparent execution.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#2C2520] mb-4">Explore</h3>
            <ul className="space-y-2.5 text-sm text-[#6E655E]">
              <li><Link to="/about" className="hover:text-[#8B6F47] transition-colors">About Us</Link></li>
              <li><Link to="/projects" className="hover:text-[#8B6F47] transition-colors">Our Projects</Link></li>
              <li><Link to="/before-after" className="hover:text-[#8B6F47] transition-colors">Before & After</Link></li>
              <li><Link to="/gallery" className="hover:text-[#8B6F47] transition-colors">Design Gallery</Link></li>
              <li><Link to="/services" className="hover:text-[#8B6F47] transition-colors">Services</Link></li>
              <li><Link to="/book-appointment" className="hover:text-[#8B6F47] transition-colors">Book Appointment</Link></li>
            </ul>
          </div>

          {/* Service Locations */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#2C2520] mb-4">Service Regions</h3>
            <ul className="space-y-2.5 text-sm text-[#6E655E]">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#8B6F47] shrink-0 mt-0.5" />
                <span>Tamil Nadu (Chennai, Coimbatore, Madurai & more)</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#8B6F47] shrink-0 mt-0.5" />
                <span>Bengaluru, Karnataka</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#8B6F47] shrink-0 mt-0.5" />
                <span>Kerala (Kochi, Trivandrum, Calicut & more)</span>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#2C2520] mb-4">Get in Touch</h3>
            <ul className="space-y-3 text-sm text-[#6E655E]">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#8B6F47] shrink-0" />
                <a href="tel:+917358549554" className="hover:text-[#8B6F47] transition-colors">
                  +91 73585 49554
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#8B6F47] shrink-0" />
                <Link to="/contact" className="hover:text-[#8B6F47] transition-colors">
                  Send an Email Enquiry
                </Link>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-[#8B6F47] shrink-0" />
                <span>Mon – Sat: 9:30 AM – 7:00 PM</span>
              </li>
              <li className="pt-1">
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1ebe57] transition-colors"
                >
                  Chat on WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#E6DDD0] pt-6 text-xs text-[#6E655E] sm:flex-row">
          <p>© {new Date().getFullYear()} JM INTERIOR. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-[#8B6F47] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-[#8B6F47] transition-colors">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
