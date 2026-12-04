import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, FolderKanban, Heart, Images, Star, Users } from 'lucide-react';
import { apiRequest } from '../services/api';
import type { AdminDashboardStats, ProjectComment, UserProfile } from '../types';

export function AdminOverview() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [recentComments, setRecentComments] = useState<ProjectComment[]>([]);
  const [recentClients, setRecentClients] = useState<UserProfile[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{
      stats: AdminDashboardStats;
      recentComments: ProjectComment[];
      recentClients: UserProfile[];
    }>('/admin/overview')
      .then((res) => {
        setStats(res.stats);
        setRecentComments(res.recentComments || []);
        setRecentClients(res.recentClients || []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load stats.'));
  }, []);

  const cards = [
    { label: 'Total Clients', value: stats?.totalClients ?? 0, icon: Users },
    { label: 'Total Projects', value: stats?.totalProjects ?? 0, icon: FolderKanban },
    { label: 'Gallery Images', value: stats?.totalGalleryImages ?? 0, icon: Images },
    { label: 'Total Appointments', value: stats?.totalAppointments ?? 0, icon: Calendar },
    { label: 'Pending Appointments', value: stats?.pendingAppointments ?? 0, icon: Calendar },
    { label: 'Confirmed Appointments', value: stats?.confirmedAppointments ?? 0, icon: Calendar },
    { label: 'Total Project Likes', value: stats?.totalLikes ?? 0, icon: Heart },
    {
      label: 'Avg Project Rating',
      value: stats?.averageRating ? stats.averageRating.toFixed(1) : '0.0',
      icon: Star,
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#2C2520]">Dashboard Overview</h1>
          <p className="text-xs text-[#6E655E]">Live business metrics from Cloud Firestore</p>
        </div>
        <Link
          to="/admin/projects/new"
          className="rounded-xl bg-[#8B6F47] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#5C472B]"
        >
          + Upload New Project
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-[#E6DDD0] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#6E655E]">{c.label}</span>
              <c.icon className="h-4 w-4 text-[#8B6F47]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-bold text-[#2C2520]">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm">
          <h2 className="font-serif text-xl font-semibold text-[#2C2520] mb-4">
            Recent Client Registrations
          </h2>
          {recentClients.length === 0 ? (
            <p className="text-xs text-[#6E655E]">No recent client registrations.</p>
          ) : (
            <div className="space-y-3">
              {recentClients.map((cl) => (
                <div
                  key={cl.uid}
                  className="flex items-center justify-between border-b border-[#F2EDE4] pb-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#2C2520]">{cl.name || 'Unnamed Client'}</p>
                    <p className="text-[#6E655E]">{cl.phoneNumber}</p>
                  </div>
                  <span className="text-[#6E655E]">{cl.city || '—'}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm">
          <h2 className="font-serif text-xl font-semibold text-[#2C2520] mb-4">Recent Comments</h2>
          {recentComments.length === 0 ? (
            <p className="text-xs text-[#6E655E]">No comments yet.</p>
          ) : (
            <div className="space-y-3">
              {recentComments.map((cm) => (
                <div key={cm.commentId} className="border-b border-[#F2EDE4] pb-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#2C2520]">{cm.clientName}</span>
                    <span className="text-[#8B6F47]">{cm.moderationStatus}</span>
                  </div>
                  <p className="mt-1 text-[#6E655E] line-clamp-2">{cm.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
