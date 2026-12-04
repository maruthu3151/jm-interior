import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { apiRequest } from '../services/api';
import type { Appointment, UserProfile } from '../types';

export function AdminClients() {
  const [clients, setClients] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [selectedClient, setSelectedClient] = useState<{
    client: UserProfile;
    appointments: Appointment[];
  } | null>(null);

  useEffect(() => {
    apiRequest<{ clients: UserProfile[] }>('/admin/clients')
      .then((res) => setClients(res.clients || []))
      .catch(() => setClients([]));
  }, []);

  async function viewClientDetail(uid: string) {
    const res = await apiRequest<{ client: UserProfile; appointments: Appointment[] }>(
      `/admin/clients/${uid}`
    );
    setSelectedClient(res);
  }

  const filtered = useMemo(() => {
    return clients.filter((c) => {
      if (cityFilter && !(c.city || '').toLowerCase().includes(cityFilter.toLowerCase())) return false;
      if (stateFilter && !(c.state || '').toLowerCase().includes(stateFilter.toLowerCase())) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          (c.name || '').toLowerCase().includes(q) ||
          (c.phoneNumber || '').includes(q) ||
          (c.email || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [clients, search, cityFilter, stateFilter]);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="font-serif text-3xl font-semibold text-[#2C2520]">Client Management</h1>

      <div className="grid gap-3 rounded-2xl border border-[#E6DDD0] bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E655E]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, email"
            className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] py-2 pl-9 pr-3 text-xs"
          />
        </div>
        <input
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          placeholder="Filter by city"
          className="rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3 py-2 text-xs"
        />
        <input
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          placeholder="Filter by state"
          className="rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3 py-2 text-xs"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E6DDD0] bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E6DDD0] bg-[#FAF8F5] text-[#6E655E]">
            <tr>
              <th className="p-3.5">Client Name</th>
              <th className="p-3.5">Mobile</th>
              <th className="p-3.5">Email</th>
              <th className="p-3.5">City / State</th>
              <th className="p-3.5 text-right">History</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EDE4]">
            {filtered.map((c) => (
              <tr key={c.uid} className="hover:bg-[#FAF8F5]/70">
                <td className="p-3.5 font-semibold text-[#2C2520]">{c.name || 'Unnamed'}</td>
                <td className="p-3.5">{c.phoneNumber}</td>
                <td className="p-3.5 text-[#6E655E]">{c.email || '—'}</td>
                <td className="p-3.5 text-[#6E655E]">
                  {[c.city, c.state].filter(Boolean).join(', ') || '—'}
                </td>
                <td className="p-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => viewClientDetail(c.uid)}
                    className="rounded-lg border border-[#E6DDD0] px-3 py-1 text-xs font-semibold hover:border-[#8B6F47]"
                  >
                    View Profile
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedClient && (
        <div className="rounded-2xl border border-[#8B6F47]/40 bg-white p-6 space-y-3 text-xs">
          <div className="flex justify-between">
            <h3 className="font-serif text-xl font-semibold">{selectedClient.client.name}</h3>
            <button type="button" onClick={() => setSelectedClient(null)} className="text-[#8B6F47]">
              Close
            </button>
          </div>
          <p>Mobile: {selectedClient.client.phoneNumber} • Email: {selectedClient.client.email || 'N/A'}</p>
          <p>Address: {selectedClient.client.address || 'N/A'}</p>
          <h4 className="font-semibold pt-2">Appointments ({selectedClient.appointments.length})</h4>
          {selectedClient.appointments.map((a) => (
            <div key={a.appointmentId} className="rounded-lg bg-[#FAF8F5] p-2.5">
              {a.date} ({a.time}) — {a.service} [{a.status}]
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
