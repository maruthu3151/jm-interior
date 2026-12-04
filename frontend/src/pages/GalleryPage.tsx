import { useEffect, useState } from 'react';
import { Share2, X, Check } from 'lucide-react';
import { usePageTitle } from '../hooks/usePageTitle';
import { fetchCategories, fetchGallery } from '../services/dataService';
import type { Category, GalleryItem } from '../types';

export function GalleryPage() {
  usePageTitle('Design Gallery', 'Browse interior design photographs across kitchens, living halls, bedrooms, and custom furniture.');
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchGallery(selectedCategory).then(({ items: data }) => {
      setItems(data);
      setLoading(false);
    });
  }, [selectedCategory]);

  async function handleShare(item: GalleryItem) {
    const shareUrl = `${window.location.origin}/gallery`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${item.title} | JM INTERIOR`,
          text: item.description,
          url: shareUrl,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopiedId(item.imageId);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="animate-fade-in">
      <section className="border-b border-[#E6DDD0] bg-[#F2EDE4]/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6F47]">
            Curated Inspiration
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#2C2520] sm:text-5xl">
            Design Gallery
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#6E655E]">
            Explore finishes, joinery details, and interior compositions from JM INTERIOR.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Category filter */}
        <div className="mb-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#8B6F47] text-white'
                : 'bg-[#F2EDE4] text-[#2C2520] hover:bg-[#E6DDD0]'
            }`}
          >
            All Photos
          </button>
          {categories.map((cat) => (
            <button
              key={cat.categoryId}
              type="button"
              onClick={() => setSelectedCategory(cat.categoryName)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === cat.categoryName
                  ? 'bg-[#8B6F47] text-white'
                  : 'bg-[#F2EDE4] text-[#2C2520] hover:bg-[#E6DDD0]'
              }`}
            >
              {cat.categoryName}
            </button>
          ))}
        </div>

        {/* Masonry Columns */}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-72 animate-pulse rounded-2xl bg-[#F2EDE4]" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-[#E6DDD0] bg-white p-12 text-center">
            <p className="font-serif text-xl text-[#2C2520]">No gallery images found in this category.</p>
          </div>
        ) : (
          <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
            {items.map((item) => (
              <div
                key={item.imageId}
                className="break-inside-avoid overflow-hidden rounded-2xl border border-[#E6DDD0] bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="block w-full overflow-hidden text-left"
                >
                  <img
                    src={item.imageURL}
                    alt={item.title}
                    loading="lazy"
                    className="w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </button>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8B6F47]">
                        {item.category} {item.isDemo ? '• Sample' : ''}
                      </span>
                      <h3 className="font-serif text-lg font-semibold text-[#2C2520]">
                        {item.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleShare(item)}
                      className="rounded-lg p-1.5 text-[#6E655E] hover:bg-[#F2EDE4] hover:text-[#2C2520]"
                      aria-label="Share image"
                    >
                      {copiedId === item.imageId ? (
                        <Check className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Share2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {item.description && (
                    <p className="mt-1 text-xs text-[#6E655E]">{item.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-[#FAF8F5] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/60 p-2 text-white hover:bg-black"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxItem.imageURL}
              alt={lightboxItem.title}
              className="max-h-[75vh] w-full object-contain bg-[#2C2520]"
            />
            <div className="p-5 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8B6F47]">
                  {lightboxItem.category}
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#2C2520]">
                  {lightboxItem.title}
                </h3>
                {lightboxItem.description && (
                  <p className="text-xs text-[#6E655E] mt-1">{lightboxItem.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleShare(lightboxItem)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6DDD0] bg-white px-3.5 py-2 text-xs font-semibold text-[#2C2520] hover:border-[#8B6F47]"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
