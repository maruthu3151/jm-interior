import { useState } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  PlusCircle,
  Columns2,
  Images,
  Users,
  CalendarCheck,
  MessageSquareMore,
  Tags,
  FileEdit,
  UserCog,
  FileSpreadsheet,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';
import { LoadingScreen } from '../components/LoadingScreen';

export const adminNavItems = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/admin/projects', label: 'Manage Projects', icon: FolderKanban },
  { to: '/admin/projects/new', label: 'Add New Project', icon: PlusCircle },
  { to: '/admin/albums', label: 'Before/After Albums', icon: Columns2 },
  { to: '/admin/gallery', label: 'Gallery Management', icon: Images },
  { to: '/admin/clients', label: 'Client Management', icon: Users },
  { to: '/admin/appointments', label: 'Appointment Management', icon: CalendarCheck },
  { to: '/admin/reviews', label: 'Reviews & Comments', icon: MessageSquareMore },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/content', label: 'Website Content', icon: FileEdit },
  { to: '/admin/profile', label: 'Admin Profile', icon: UserCog },
  { to: '/admin/exports', label: 'Export Reports', icon: FileSpreadsheet },
  { to: '/admin/settings', label: 'Settings & Audit Logs', icon: Settings },
];

export function AdminLayout() {
  const { user, profile, isAdmin, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  if (loading) return <LoadingScreen message="Verifying administrator session..." />;
  if (!user) return <Navigate to="/login?redirect=/admin" replace />;
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] p-6 text-center">
        <BrandLogo imgClassName="h-14 w-14" />
        <h1 className="mt-6 font-serif text-3xl font-semibold text-[#2C2520]">
          Administrator Access Denied
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#6E655E]">
          Your mobile number is not authorized for JM INTERIOR administration. Only configured
          owner accounts can access this portal.
        </p>
        <Link
          to="/"
          className="mt-6 rounded-xl bg-[#8B6F47] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Return to Website
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-[#2C2520]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E6DDD0] bg-white lg:flex lg:flex-col">
        <div className="border-b border-[#E6DDD0] p-5">
          <Link to="/admin">
            <BrandLogo imgClassName="h-9 w-9" subtitle="ADMIN PORTAL" />
          </Link>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {adminNavItems.map((item) => {
            const active = item.exact
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#8B6F47] text-white'
                    : 'text-[#2C2520]/80 hover:bg-[#F2EDE4]'
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-[#E6DDD0] p-3 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#6E655E] hover:bg-[#F2EDE4]"
          >
            <ExternalLink className="h-4 w-4" />
            View Public Site
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E6DDD0] pb-4">
              <BrandLogo imgClassName="h-8 w-8" subtitle="ADMIN" />
              <button type="button" onClick={() => setSidebarOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 flex-1 space-y-1 overflow-y-auto">
              {adminNavItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#2C2520] hover:bg-[#F2EDE4]"
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between border-b border-[#E6DDD0] bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-1.5 hover:bg-[#F2EDE4] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="font-serif text-lg font-semibold text-[#2C2520]">
              JM INTERIOR Administration
            </h2>
          </div>
          <div className="text-right text-xs">
            <p className="font-semibold text-[#2C2520]">{profile?.name || 'Administrator'}</p>
            <p className="text-[#6E655E]">{profile?.phoneNumber}</p>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
