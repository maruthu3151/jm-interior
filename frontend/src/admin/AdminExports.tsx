import { useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { apiDownloadBlob } from '../services/api';

export function AdminExports() {
  const [cityFilter, setCityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [downloading, setDownloading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function downloadFile(endpoint: string, filename: string, key: string) {
    setError(null);
    setDownloading(key);
    try {
      const blob = await apiDownloadBlob(endpoint);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setDownloading(null);
    }
  }

  const clientQuery = cityFilter ? `?city=${encodeURIComponent(cityFilter)}` : '';
  const aptParams = new URLSearchParams();
  if (cityFilter) aptParams.set('city', cityFilter);
  if (statusFilter) aptParams.set('status', statusFilter);
  const aptQuery = aptParams.toString() ? `?${aptParams.toString()}` : '';

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#2C2520]">Export Business Reports</h1>
        <p className="text-xs text-[#6E655E] mt-1">
          Generate live Excel (.xlsx) and PDF (.pdf) reports from Cloud Firestore.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-800">
          {error}
        </div>
      )}

      <div className="grid gap-4 rounded-2xl border border-[#E6DDD0] bg-white p-5 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold mb-1">Optional City Filter</label>
          <input
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            placeholder="e.g. Chennai, Bengaluru, Kochi"
            className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Optional Appointment Status Filter</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2 text-xs"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#2C2520]">Clients Report</h2>
          <p className="text-xs text-[#6E655E]">
            Client ID, Full Name, Mobile Number, Email, Address, City, State, Registration Date.
          </p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={downloading !== null}
              onClick={() => downloadFile(`/admin/exports/clients.xlsx${clientQuery}`, 'jm-clients.xlsx', 'c-xlsx')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <FileSpreadsheet className="h-4 w-4" />
              {downloading === 'c-xlsx' ? 'Generating...' : 'Download Excel (.xlsx)'}
            </button>
            <button
              type="button"
              disabled={downloading !== null}
              onClick={() => downloadFile(`/admin/exports/clients.pdf${clientQuery}`, 'jm-clients.pdf', 'c-pdf')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B6F47] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#5C472B]"
            >
              <FileText className="h-4 w-4" />
              {downloading === 'c-pdf' ? 'Generating...' : 'Download PDF (.pdf)'}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#2C2520]">Appointments Report</h2>
          <p className="text-xs text-[#6E655E]">
            Appointment ID, Client Name, Phone, Email, Date, Time, Location, Service, Status.
          </p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={downloading !== null}
              onClick={() => downloadFile(`/admin/exports/appointments.xlsx${aptQuery}`, 'jm-appointments.xlsx', 'a-xlsx')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <FileSpreadsheet className="h-4 w-4" />
              {downloading === 'a-xlsx' ? 'Generating...' : 'Download Excel (.xlsx)'}
            </button>
            <button
              type="button"
              disabled={downloading !== null}
              onClick={() => downloadFile(`/admin/exports/appointments.pdf${aptQuery}`, 'jm-appointments.pdf', 'a-pdf')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B6F47] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#5C472B]"
            >
              <FileText className="h-4 w-4" />
              {downloading === 'a-pdf' ? 'Generating...' : 'Download PDF (.pdf)'}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#2C2520]">Projects Report</h2>
          <p className="text-xs text-[#6E655E]">
            Complete catalog of uploaded projects, categories, locations, pricing, and publish status.
          </p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={downloading !== null}
              onClick={() => downloadFile('/admin/exports/projects.xlsx', 'jm-projects.xlsx', 'p-xlsx')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Download className="h-4 w-4" />
              {downloading === 'p-xlsx' ? 'Generating...' : 'Download Excel (.xlsx)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
