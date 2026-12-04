import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Eye, EyeOff, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { apiRequest } from '../services/api';
import { DEFAULT_CATEGORIES } from '../utils/constants';
import type { Category, PriceType, Project, ProjectAlbum, ProjectStatus } from '../types';

export function AdminProjectsList() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await apiRequest<{ projects: Project[] }>('/admin/projects');
      setProjects(res.projects || []);
    } catch {
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function togglePublish(proj: Project) {
    await apiRequest(`/admin/projects/${proj.projectId}`, {
      method: 'PUT',
      body: JSON.stringify({ published: !proj.published }),
    });
    load();
  }

  async function handleDelete(proj: Project) {
    if (!window.confirm(`Permanently delete project "${proj.title}" and its album?`)) return;
    await apiRequest(`/admin/projects/${proj.projectId}`, { method: 'DELETE' });
    load();
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold text-[#2C2520]">Manage Projects</h1>
        <Link
          to="/admin/projects/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B6F47] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#5C472B]"
        >
          <Plus className="h-4 w-4" /> Add Project
        </Link>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-[#F2EDE4]" />
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-[#E6DDD0] bg-white p-10 text-center text-sm text-[#6E655E]">
          No projects uploaded yet. Click “Add Project” to publish your first interior project.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E6DDD0] bg-white shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E6DDD0] bg-[#FAF8F5] text-[#6E655E]">
              <tr>
                <th className="p-4">Project</th>
                <th className="p-4">Category</th>
                <th className="p-4">Location</th>
                <th className="p-4">Price</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EDE4]">
              {projects.map((p) => (
                <tr key={p.projectId} className="hover:bg-[#FAF8F5]/70">
                  <td className="p-4 flex items-center gap-3">
                    <img src={p.coverImage} alt={p.title} className="h-11 w-14 rounded-lg object-cover" />
                    <span className="font-semibold text-[#2C2520]">{p.title}</span>
                  </td>
                  <td className="p-4 text-[#6E655E]">{p.categoryName || p.categoryId}</td>
                  <td className="p-4 text-[#6E655E]">{p.city}, {p.state}</td>
                  <td className="p-4 font-semibold text-[#5C472B]">{p.price}</td>
                  <td className="p-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        p.published ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {p.published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => togglePublish(p)}
                      title={p.published ? 'Unpublish' : 'Publish'}
                      className="rounded-lg border border-[#E6DDD0] p-1.5 hover:bg-[#F2EDE4]"
                    >
                      {p.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                    <Link
                      to={`/admin/projects/edit/${p.projectId}`}
                      className="inline-block rounded-lg border border-[#E6DDD0] p-1.5 hover:bg-[#F2EDE4]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminProjectForm() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(projectId);

  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(DEFAULT_CATEGORIES[0].categoryId);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('Tamil Nadu');
  const [price, setPrice] = useState('');
  const [priceType, setPriceType] = useState<PriceType>('starting');
  const [materials, setMaterials] = useState('');
  const [duration, setDuration] = useState('');
  const [completionDate, setCompletionDate] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('completed');
  const [published, setPublished] = useState(true);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ categories: Category[] }>('/public/categories')
      .then((res) => {
        if (res.categories?.length) setCategories(res.categories);
      })
      .catch(() => {});

    if (projectId) {
      apiRequest<{ project: Project }>(`/public/projects/${projectId}`)
        .then(({ project: p }) => {
          setTitle(p.title);
          setCategoryId(p.categoryId);
          setDescription(p.description);
          setLocation(p.location);
          setCity(p.city);
          setStateVal(p.state);
          setPrice(p.price);
          setPriceType(p.priceType);
          setMaterials((p.materials || []).join(', '));
          setDuration(p.duration);
          setCompletionDate(p.completionDate);
          setStatus(p.status);
          setPublished(p.published);
          setCoverPreview(p.coverImage);
        })
        .catch(() => {});
    }
  }, [projectId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      let coverImageUrl = coverPreview;
      if (coverFile) {
        const fd = new FormData();
        fd.append('file', coverFile);
        const up = await apiRequest<{ url: string }>('/admin/upload?folder=projects', {
          method: 'POST',
          body: fd,
        });
        coverImageUrl = up.url;
      }

      if (!coverImageUrl) {
        throw new Error('Please upload a project cover image.');
      }

      const catObj = categories.find((c) => c.categoryId === categoryId);
      const payload = {
        title,
        categoryId,
        categoryName: catObj?.categoryName || categoryId,
        description,
        location,
        city,
        state: stateVal,
        price,
        priceType,
        materials: materials.split(',').map((m) => m.trim()).filter(Boolean),
        duration,
        completionDate,
        status,
        coverImage: coverImageUrl,
        published,
      };

      if (isEdit && projectId) {
        await apiRequest(`/admin/projects/${projectId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/admin/projects', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      navigate('/admin/projects');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <h1 className="font-serif text-3xl font-semibold text-[#2C2520]">
        {isEdit ? 'Edit Project' : 'Add New Project'}
      </h1>

      {error && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-800">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold mb-1">Project Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Category *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
            >
              {categories.map((c) => (
                <option key={c.categoryId} value={c.categoryId}>
                  {c.categoryName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Description *</label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Location / Area *</label>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Anna Nagar"
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">City *</label>
            <input
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Chennai"
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">State *</label>
            <input
              required
              value={stateVal}
              onChange={(e) => setStateVal(e.target.value)}
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold mb-1">Project Price (Public) *</label>
            <input
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="₹3,50,000"
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Price Type</label>
            <select
              value={priceType}
              onChange={(e) => setPriceType(e.target.value as PriceType)}
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
            >
              <option value="fixed">Fixed Price</option>
              <option value="starting">Starting Price</option>
              <option value="range">Price Range</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Duration</label>
            <input
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="45 Days"
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Completion Date</label>
            <input
              type="date"
              value={completionDate}
              onChange={(e) => setCompletionDate(e.target.value)}
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
            >
              <option value="completed">Completed</option>
              <option value="in_progress">In Progress</option>
              <option value="upcoming">Upcoming</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Materials Used (comma-separated)</label>
          <input
            value={materials}
            onChange={(e) => setMaterials(e.target.value)}
            placeholder="BWP Marine Ply, Natural Oak Veneer, Blum Hardware"
            className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Cover Image *</label>
          <div className="flex items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold hover:border-[#8B6F47]">
              <Upload className="h-4 w-4 text-[#8B6F47]" />
              Select Cover Photo
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setCoverFile(f);
                    setCoverPreview(URL.createObjectURL(f));
                  }
                }}
                className="hidden"
              />
            </label>
            {coverPreview && (
              <img src={coverPreview} alt="Cover preview" className="h-16 w-24 rounded-lg object-cover" />
            )}
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
          />
          Publish immediately on public website
        </label>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#8B6F47] px-6 py-3 text-sm font-semibold text-white hover:bg-[#5C472B] disabled:opacity-60"
        >
          {saving ? 'Saving...' : isEdit ? 'Update Project' : 'Create Project'}
        </button>
      </form>
    </div>
  );
}

export function AdminBeforeAfterAlbums() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [album, setAlbum] = useState<ProjectAlbum | null>(null);
  const [section, setSection] = useState<'beforeImages' | 'afterImages' | 'additionalImages'>(
    'beforeImages'
  );
  const [caption, setCaption] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    apiRequest<{ projects: Project[] }>('/admin/projects')
      .then((res) => {
        setProjects(res.projects || []);
        if (res.projects?.length) setSelectedProjectId(res.projects[0].projectId);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedProjectId) return;
    apiRequest<{ album: ProjectAlbum | null }>(`/public/projects/${selectedProjectId}`)
      .then((res) => setAlbum(res.album))
      .catch(() => setAlbum(null));
  }, [selectedProjectId]);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProjectId || !files?.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append('files', f));
      fd.append('section', section);
      fd.append('caption', caption);
      const updated = await apiRequest<ProjectAlbum>(
        `/admin/projects/${selectedProjectId}/album`,
        { method: 'POST', body: fd }
      );
      setAlbum(updated);
      setCaption('');
      setFiles(null);
    } finally {
      setUploading(false);
    }
  }

  async function handleRemoveImage(sec: string, imageId: string) {
    if (!window.confirm('Remove this image from album?')) return;
    const updated = await apiRequest<ProjectAlbum>(
      `/admin/projects/${selectedProjectId}/album/${sec}/${imageId}`,
      { method: 'DELETE' }
    );
    setAlbum(updated);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="font-serif text-3xl font-semibold text-[#2C2520]">Before & After Albums</h1>

      <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm space-y-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Select Project</label>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full max-w-md rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
          >
            {projects.map((p) => (
              <option key={p.projectId} value={p.projectId}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        <form onSubmit={handleUpload} className="grid gap-4 sm:grid-cols-4 items-end">
          <div>
            <label className="block text-xs font-semibold mb-1">Album Section</label>
            <select
              value={section}
              onChange={(e) => setSection(e.target.value as typeof section)}
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3 py-2 text-xs"
            >
              <option value="beforeImages">Before Photos</option>
              <option value="afterImages">After Photos</option>
              <option value="additionalImages">Additional Photos</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Caption</label>
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Optional caption"
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Select Images</label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setFiles(e.target.files)}
              className="text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={uploading || !selectedProjectId}
            className="rounded-xl bg-[#8B6F47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5C472B] disabled:opacity-60"
          >
            {uploading ? 'Uploading...' : 'Upload to Album'}
          </button>
        </form>
      </div>

      {album && (
        <div className="grid gap-6 md:grid-cols-3">
          {(['beforeImages', 'afterImages', 'additionalImages'] as const).map((sec) => (
            <div key={sec} className="rounded-2xl border border-[#E6DDD0] bg-white p-5">
              <h3 className="font-serif text-lg font-semibold text-[#2C2520] mb-3 capitalize">
                {sec.replace('Images', ' Photos')}
              </h3>
              <div className="space-y-3">
                {(album[sec] || []).map((img) => (
                  <div key={img.id} className="relative rounded-xl border border-[#E6DDD0] overflow-hidden">
                    <img src={img.url} alt={img.caption || sec} className="h-32 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(sec, img.id)}
                      className="absolute right-2 top-2 rounded-full bg-rose-600 p-1 text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
