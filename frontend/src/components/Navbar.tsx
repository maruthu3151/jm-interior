import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Calendar, User, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/before-after', label: 'Before & After' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/services', label: 'Services' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, profile, isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6DDD0]/80 bg-[#FAF8F5]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
          <BrandLogo imgClassName="h-10 w-10" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main Navigation">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#8B6F47] underline underline-offset-8 decoration-2'
                    : 'text-[#2C2520]/80 hover:text-[#8B6F47]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#8B6F47]/40 bg-[#F2EDE4] px-3 py-2 text-xs font-semibold text-[#5C472B] hover:bg-[#E6DDD0] transition-colors"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
          )}
          <Link
            to={user ? '/profile' : '/login'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6DDD0] bg-white px-3.5 py-2 text-sm font-medium text-[#2C2520] hover:border-[#8B6F47] transition-colors"
          >
            <User className="h-4 w-4 text-[#8B6F47]" />
            {user ? profile?.name?.split(' ')[0] || 'Profile' : 'Login'}
          </Link>
          <Link
            to="/book-appointment"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B6F47] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#5C472B] transition-colors"
          >
            <Calendar className="h-4 w-4" />
            Book Appointment
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-[#2C2520] hover:bg-[#F2EDE4] lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E6DDD0] bg-[#FAF8F5] px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile Navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F2EDE4] text-[#8B6F47] font-semibold'
                      : 'text-[#2C2520] hover:bg-[#F2EDE4]/60'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="my-2 border-t border-[#E6DDD0]" />
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg bg-[#F2EDE4] px-3 py-2.5 text-sm font-semibold text-[#5C472B]"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin Dashboard
              </Link>
            )}
            <Link
              to={user ? '/profile' : '/login'}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg border border-[#E6DDD0] bg-white px-3 py-2.5 text-sm font-medium text-[#2C2520]"
            >
              <User className="h-4 w-4 text-[#8B6F47]" />
              {user ? 'My Profile & Dashboard' : 'Client Login (OTP)'}
            </Link>
            <Link
              to="/book-appointment"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#8B6F47] px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Calendar className="h-4 w-4" />
              Book Appointment
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
