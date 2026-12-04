import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { apiRequest } from '../services/api';
import type { Appointment, AppointmentStatus } from '../types';

export function AdminAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [cityFilter, setCityFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selected, setSelected] = useState<Appointment | null>(null);

  async function load() {
    try {
      const res = await apiRequest<{ appointments: Appointment[] }>('/admin/appointments');
      setAppointments(res.appointments || []);
    } catch {
      setAppointments([]);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: string, status: AppointmentStatus) {
    try {
      await apiRequest(`/admin/appointments/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      load();
      if (selected?.appointmentId === id) {
        setSelected({ ...selected, status });
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to update status.');
    }
  }

  async function handleRescheduleDecision(id: string, decision: 'approved' | 'rejected') {
    await apiRequest(`/admin/appointments/${id}/reschedule`, {
      method: 'PUT',
      body: JSON.stringify({ decision }),
    });
    load();
  }

  const filtered = useMemo(() => {
    return appointments.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (cityFilter && !a.city.toLowerCase().includes(cityFilter.toLowerCase())) return false;
      if (dateFilter && a.date !== dateFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          a.clientName.toLowerCase().includes(q) ||
          a.phoneNumber.includes(q) ||
          a.appointmentId.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [appointments, statusFilter, cityFilter, dateFilter, search]);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="font-serif text-3xl font-semibold text-[#2C2520]">Appointment Management</h1>

      <div className="grid gap-3 rounded-2xl border border-[#E6DDD0] bg-white p-4 sm:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E655E]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, ID"
            className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] py-2 pl-9 pr-3 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3 py-2 text-xs"
        >
          <option value="all">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <input
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          placeholder="Filter by city"
          className="rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3 py-2 text-xs"
        />
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3 py-2 text-xs"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E6DDD0] bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E6DDD0] bg-[#FAF8F5] text-[#6E655E]">
            <tr>
              <th className="p-3.5">Client</th>
              <th className="p-3.5">Date & Time</th>
              <th className="p-3.5">Location</th>
              <th className="p-3.5">Service</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EDE4]">
            {filtered.map((a) => (
              <tr key={a.appointmentId} className="hover:bg-[#FAF8F5]/70">
                <td className="p-3.5">
                  <p className="font-semibold text-[#2C2520]">{a.clientName}</p>
                  <p className="text-[#6E655E]">{a.phoneNumber}</p>
                </td>
                <td className="p-3.5">
                  <p className="font-medium">{a.date}</p>
                  <p className="text-[#6E655E]">{a.time}</p>
                </td>
                <td className="p-3.5">{a.city}, {a.state}</td>
                <td className="p-3.5">{a.service}</td>
                <td className="p-3.5">
                  <span className="rounded-full bg-[#F2EDE4] px-2.5 py-1 text-[11px] font-semibold">
                    {a.status}
                  </span>
                  {a.rescheduleRequest?.status === 'pending' && (
                    <div className="mt-1 flex gap-1">
                      <button
                        type="button"
                        onClick={() => handleRescheduleDecision(a.appointmentId, 'approved')}
                        className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] text-white"
                      >
                        Approve Reschedule
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRescheduleDecision(a.appointmentId, 'rejected')}
                        className="rounded bg-rose-600 px-2 py-0.5 text-[10px] text-white"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </td>
                <td className="p-3.5 text-right space-x-1">
                  <button
                    type="button"
                    onClick={() => setSelected(a)}
                    className="rounded-lg border border-[#E6DDD0] px-2.5 py-1 text-[11px]"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(a.appointmentId, 'Confirmed')}
                    className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] text-white"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(a.appointmentId, 'Completed')}
                    className="rounded-lg bg-[#8B6F47] px-2.5 py-1 text-[11px] text-white"
                  >
                    Complete
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(a.appointmentId, 'Cancelled')}
                    className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] text-white"
                  >
                    Cancel
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="rounded-2xl border border-[#8B6F47]/40 bg-white p-6 space-y-2 text-xs">
          <div className="flex justify-between">
            <h3 className="font-serif text-lg font-semibold">Appointment #{selected.appointmentId}</h3>
            <button type="button" onClick={() => setSelected(null)} className="text-[#8B6F47]">
              Close
            </button>
          </div>
          <p><strong>Client:</strong> {selected.clientName} ({selected.email}, {selected.phoneNumber})</p>
          <p><strong>Location:</strong> {selected.city}, {selected.state}</p>
          <p><strong>Description:</strong> {selected.description}</p>
          {selected.additionalMessage && <p><strong>Note:</strong> {selected.additionalMessage}</p>}
        </div>
      )}
    </div>
  );
}
