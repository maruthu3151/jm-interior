import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Bookmark,
  Calendar,
  LogOut,
  MessageSquare,
  Settings,
  Star,
  User,
  Upload,
  XCircle,
  Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { apiRequest } from '../services/api';
import { LoadingScreen } from '../components/LoadingScreen';
import type { Appointment, Project, ProjectComment } from '../types';
import { APPOINTMENT_TIME_SLOTS } from '../utils/constants';

type Tab = 'profile' | 'appointments' | 'favourites' | 'comments' | 'ratings' | 'settings';

export function ClientDashboardPage() {
  usePageTitle('My Dashboard');
  const { user, profile, loading, refreshProfile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('profile');

  // Profile form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  // Dashboard data
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [favourites, setFavourites] = useState<Project[]>([]);
  const [myComments, setMyComments] = useState<ProjectComment[]>([]);
  const [myRatings, setMyRatings] = useState<Array<{ projectId: string; projectTitle: string; rating: number }>>([]);
  const [rescheduleTarget, setRescheduleTarget] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState(APPOINTMENT_TIME_SLOTS[0]);
  const [rescheduleReason, setRescheduleReason] = useState('');

  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setEmail(profile.email || '');
      setAddress(profile.address || '');
      setCity(profile.city || '');
      setStateVal(profile.state || '');
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    apiRequest<{ appointments: Appointment[] }>('/client/appointments')
      .then((d) => setAppointments(d.appointments || []))
      .catch(() => {});
    apiRequest<{ favourites: Project[] }>('/client/favourites')
      .then((d) => setFavourites(d.favourites || []))
      .catch(() => {});
    apiRequest<{ comments: ProjectComment[]; ratings: Array<{ projectId: string; projectTitle: string; rating: number }> }>(
      '/client/activity'
    )
      .then((d) => {
        setMyComments(d.comments || []);
        setMyRatings(d.ratings || []);
      })
      .catch(() => {});
  }, [user]);

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login?redirect=/profile" replace />;

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      await apiRequest('/client/profile', {
        method: 'PUT',
        body: JSON.stringify({ name, email, address, city, state: stateVal }),
      });
      await refreshProfile();
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileMsg(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      await apiRequest('/client/profile/photo', { method: 'POST', body: formData });
      await refreshProfile();
      setProfileMsg('Profile photo updated.');
    } catch (err) {
      setProfileMsg(err instanceof Error ? err.message : 'Failed to upload photo.');
    }
  }

  async function handleCancelAppointment(appointmentId: string) {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await apiRequest(`/client/appointments/${appointmentId}/cancel`, { method: 'POST' });
      setAppointments((prev) =>
        prev.map((a) => (a.appointmentId === appointmentId ? { ...a, status: 'Cancelled' } : a))
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to cancel appointment.');
    }
  }

  async function handleRequestReschedule(appointmentId: string) {
    if (!rescheduleDate || !rescheduleReason.trim()) return;
    try {
      await apiRequest(`/client/appointments/${appointmentId}/reschedule`, {
        method: 'POST',
        body: JSON.stringify({
          requestedDate: rescheduleDate,
          requestedTime: rescheduleTime,
          reason: rescheduleReason,
        }),
      });
      setAppointments((prev) =>
        prev.map((a) =>
          a.appointmentId === appointmentId
            ? {
                ...a,
                rescheduleRequest: {
                  requestedDate: rescheduleDate,
                  requestedTime: rescheduleTime,
                  reason: rescheduleReason,
                  status: 'pending',
                  requestedAt: new Date().toISOString(),
                },
              }
            : a
        )
      );
      setRescheduleTarget(null);
      setRescheduleReason('');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to request reschedule.');
    }
  }

  async function handleRemoveFavourite(projectId: string) {
    await apiRequest(`/client/projects/${projectId}/favourite`, { method: 'POST' });
    setFavourites((prev) => prev.filter((p) => p.projectId !== projectId));
  }

  const tabs: Array<{ id: Tab; label: string; icon: typeof User }> = [
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'appointments', label: 'My Appointments', icon: Calendar },
    { id: 'favourites', label: 'Favourite Projects', icon: Bookmark },
    { id: 'comments', label: 'My Comments', icon: MessageSquare },
    { id: 'ratings', label: 'My Ratings', icon: Star },
    { id: 'settings', label: 'Account Settings', icon: Settings },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-in">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-[#E6DDD0] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3 pb-4 border-b border-[#F2EDE4]">
              {profile?.photoURL ? (
                <img
                  src={profile.photoURL}
                  alt={profile.name}
                  className="h-12 w-12 rounded-full object-cover border border-[#E6DDD0]"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F2EDE4] font-serif text-lg font-bold text-[#8B6F47]">
                  {(profile?.name || 'C').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate font-semibold text-sm text-[#2C2520]">
                  {profile?.name || 'JM Client'}
                </p>
                <p className="truncate text-xs text-[#6E655E]">{profile?.phoneNumber}</p>
              </div>
            </div>

            <nav className="mt-4 space-y-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                    activeTab === t.id
                      ? 'bg-[#8B6F47] text-white'
                      : 'text-[#2C2520] hover:bg-[#F2EDE4]'
                  }`}
                >
                  <t.icon className="h-4 w-4" />
                  {t.label}
                </button>
              ))}

              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 mt-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </nav>
          </div>
        </aside>

        {/* Content */}
        <div className="lg:col-span-9">
          {activeTab === 'profile' && (
            <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 sm:p-8 shadow-sm">
              <h1 className="font-serif text-2xl font-semibold text-[#2C2520]">My Profile</h1>
              <p className="text-xs text-[#6E655E] mt-1">
                Client ID: <code>{profile?.uid}</code>
              </p>

              <div className="mt-5 flex items-center gap-4">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-[#2C2520] hover:border-[#8B6F47]">
                  <Upload className="h-4 w-4 text-[#8B6F47]" />
                  Upload Profile Photo
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>

              {profileMsg && (
                <p className="mt-4 rounded-lg bg-[#F2EDE4] px-3.5 py-2 text-xs text-[#5C472B]">
                  {profileMsg}
                </p>
              )}

              <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2520] mb-1">Full Name</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2520] mb-1">
                      Mobile Number (Verified & Non-editable)
                    </label>
                    <input
                      value={profile?.phoneNumber || ''}
                      disabled
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#F2EDE4]/70 px-4 py-2.5 text-sm text-[#6E655E] cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2520] mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2520] mb-1">Address</label>
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2520] mb-1">City</label>
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2520] mb-1">State</label>
                    <input
                      value={stateVal}
                      onChange={(e) => setStateVal(e.target.value)}
                      className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-xl bg-[#8B6F47] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5C472B] disabled:opacity-60"
                >
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold text-[#2C2520]">My Appointments</h2>
                <Link
                  to="/book-appointment"
                  className="rounded-xl bg-[#8B6F47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5C472B]"
                >
                  + New Booking
                </Link>
              </div>

              {appointments.length === 0 ? (
                <p className="text-sm text-[#6E655E]">You have no appointments yet.</p>
              ) : (
                <div className="space-y-4">
                  {appointments.map((apt) => (
                    <div
                      key={apt.appointmentId}
                      className="rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="text-xs font-semibold text-[#8B6F47]">{apt.service}</span>
                          <h3 className="font-semibold text-sm text-[#2C2520] mt-0.5">
                            {apt.date} at {apt.time}
                          </h3>
                          <p className="text-xs text-[#6E655E]">
                            {apt.city}, {apt.state} • ID: {apt.appointmentId}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            apt.status === 'Confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : apt.status === 'Cancelled'
                              ? 'bg-rose-100 text-rose-800'
                              : apt.status === 'Completed'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {apt.status}
                        </span>
                      </div>

                      {apt.rescheduleRequest && (
                        <div className="mt-3 rounded-lg bg-white p-3 text-xs text-[#6E655E] border border-[#E6DDD0]">
                          Reschedule Request ({apt.rescheduleRequest.status}):{' '}
                          {apt.rescheduleRequest.requestedDate} at {apt.rescheduleRequest.requestedTime}
                        </div>
                      )}

                      {(apt.status === 'Pending' || apt.status === 'Confirmed') && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setRescheduleTarget(apt.appointmentId)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E6DDD0] bg-white px-3 py-1.5 text-xs font-semibold text-[#2C2520] hover:border-[#8B6F47]"
                          >
                            <Clock className="h-3.5 w-3.5" /> Request Reschedule
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancelAppointment(apt.appointmentId)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Cancel
                          </button>
                        </div>
                      )}

                      {rescheduleTarget === apt.appointmentId && (
                        <div className="mt-4 space-y-3 rounded-xl border border-[#E6DDD0] bg-white p-4">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <input
                              type="date"
                              value={rescheduleDate}
                              onChange={(e) => setRescheduleDate(e.target.value)}
                              className="rounded-lg border border-[#E6DDD0] px-3 py-2 text-xs"
                            />
                            <select
                              value={rescheduleTime}
                              onChange={(e) => setRescheduleTime(e.target.value)}
                              className="rounded-lg border border-[#E6DDD0] px-3 py-2 text-xs"
                            >
                              {APPOINTMENT_TIME_SLOTS.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </div>
                          <input
                            type="text"
                            placeholder="Reason for rescheduling"
                            value={rescheduleReason}
                            onChange={(e) => setRescheduleReason(e.target.value)}
                            className="w-full rounded-lg border border-[#E6DDD0] px-3 py-2 text-xs"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleRequestReschedule(apt.appointmentId)}
                              className="rounded-lg bg-[#8B6F47] px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              Submit Request
                            </button>
                            <button
                              type="button"
                              onClick={() => setRescheduleTarget(null)}
                              className="rounded-lg border border-[#E6DDD0] px-3 py-1.5 text-xs"
                            >
                              Close
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'favourites' && (
            <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="font-serif text-2xl font-semibold text-[#2C2520] mb-5">
                Favourite Projects
              </h2>
              {favourites.length === 0 ? (
                <p className="text-sm text-[#6E655E]">No saved projects yet.</p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {favourites.map((p) => (
                    <div
                      key={p.projectId}
                      className="flex items-center gap-4 rounded-xl border border-[#E6DDD0] p-3"
                    >
                      <img
                        src={p.coverImage}
                        alt={p.title}
                        className="h-16 w-20 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/projects/${p.projectId}`}
                          className="block truncate font-semibold text-sm text-[#2C2520] hover:text-[#8B6F47]"
                        >
                          {p.title}
                        </Link>
                        <p className="text-xs text-[#6E655E]">{p.location}</p>
                        <button
                          type="button"
                          onClick={() => handleRemoveFavourite(p.projectId)}
                          className="mt-1 text-xs text-rose-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'comments' && (
            <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="font-serif text-2xl font-semibold text-[#2C2520] mb-5">My Comments</h2>
              {myComments.length === 0 ? (
                <p className="text-sm text-[#6E655E]">You haven’t posted any comments yet.</p>
              ) : (
                <div className="space-y-3">
                  {myComments.map((c) => (
                    <div key={c.commentId} className="rounded-xl border border-[#E6DDD0] p-4">
                      <p className="text-sm text-[#2C2520]">{c.comment}</p>
                      <Link
                        to={`/projects/${c.projectId}`}
                        className="mt-1 inline-block text-xs font-semibold text-[#8B6F47]"
                      >
                        View Project →
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'ratings' && (
            <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="font-serif text-2xl font-semibold text-[#2C2520] mb-5">My Ratings</h2>
              {myRatings.length === 0 ? (
                <p className="text-sm text-[#6E655E]">You haven’t rated any projects yet.</p>
              ) : (
                <div className="space-y-3">
                  {myRatings.map((r) => (
                    <div
                      key={r.projectId}
                      className="flex items-center justify-between rounded-xl border border-[#E6DDD0] p-4"
                    >
                      <Link to={`/projects/${r.projectId}`} className="text-sm font-semibold text-[#2C2520]">
                        {r.projectTitle || r.projectId}
                      </Link>
                      <span className="text-sm font-bold text-[#8B6F47]">{r.rating} / 5 ★</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 sm:p-8 shadow-sm space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#2C2520]">Account Settings</h2>
              <p className="text-sm text-[#6E655E]">
                Your account is secured via Firebase Mobile OTP authentication. Your registered
                mobile number (<strong>{profile?.phoneNumber}</strong>) is locked from casual
                editing for security.
              </p>
              <p className="text-xs text-[#6E655E]">
                Registration Date: {profile?.createdAt ? new Date(profile.createdAt).toLocaleString('en-IN') : 'N/A'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
