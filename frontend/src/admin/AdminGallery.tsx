import { useEffect, useState } from 'react';
import { Eye, EyeOff, Trash2, Upload } from 'lucide-react';
import { apiRequest } from '../services/api';
import { DEFAULT_CATEGORIES } from '../utils/constants';
import type { GalleryItem } from '../types';

export function AdminGallery() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0].categoryName);
  const [files, setFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);

  async function load() {
    try {
      const res = await apiRequest<{ items: GalleryItem[] }>('/admin/gallery');
      setItems(res.items || []);
    } catch {
      setItems([]);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleBatchUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!files?.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append('files', f));
      fd.append('title', title || 'JM Interior Design');
      fd.append('description', description);
      fd.append('category', category);
      fd.append('published', 'true');
      await apiRequest('/admin/gallery/batch', { method: 'POST', body: fd });
      setTitle('');
      setDescription('');
      setFiles(null);
      load();
    } finally {
      setUploading(false);
    }
  }

  async function togglePublish(item: GalleryItem) {
    await apiRequest(`/admin/gallery/${item.imageId}`, {
      method: 'PUT',
      body: JSON.stringify({ published: !item.published }),
    });
    load();
  }

  async function handleDelete(item: GalleryItem) {
    if (!window.confirm(`Delete "${item.title}" from gallery?`)) return;
    await apiRequest(`/admin/gallery/${item.imageId}`, { method: 'DELETE' });
    load();
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="font-serif text-3xl font-semibold text-[#2C2520]">Gallery Management</h1>

      <form
        onSubmit={handleBatchUpload}
        className="rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm space-y-4"
      >
        <h2 className="font-serif text-xl font-semibold text-[#2C2520]">Batch Upload Photos</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Gallery Title"
            className="rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2 text-sm"
          >
            {DEFAULT_CATEGORIES.map((c) => (
              <option key={c.categoryId} value={c.categoryName}>
                {c.categoryName}
              </option>
            ))}
          </select>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description"
            className="rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3.5 py-2 text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold hover:border-[#8B6F47]">
            <Upload className="h-4 w-4 text-[#8B6F47]" />
            Select Multiple Images
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setFiles(e.target.files)}
              className="hidden"
            />
          </label>
          {files && <span className="text-xs text-[#6E655E]">{files.length} file(s) selected</span>}
          <button
            type="submit"
            disabled={uploading || !files?.length}
            className="ml-auto rounded-xl bg-[#8B6F47] px-5 py-2 text-xs font-semibold text-white hover:bg-[#5C472B] disabled:opacity-60"
          >
            {uploading ? 'Uploading...' : 'Upload to Gallery'}
          </button>
        </div>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.imageId} className="overflow-hidden rounded-2xl border border-[#E6DDD0] bg-white">
            <img src={item.imageURL} alt={item.title} className="h-44 w-full object-cover" />
            <div className="p-3.5">
              <p className="text-[11px] font-semibold text-[#8B6F47]">{item.category}</p>
              <p className="truncate font-semibold text-xs text-[#2C2520]">{item.title}</p>
              <div className="mt-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => togglePublish(item)}
                  className="inline-flex items-center gap-1 text-xs text-[#6E655E] hover:text-[#2C2520]"
                >
                  {item.published ? <Eye className="h-3.5 w-3.5 text-emerald-600" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {item.published ? 'Published' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="text-rose-600 hover:text-rose-800"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
