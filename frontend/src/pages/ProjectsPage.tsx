import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { usePageTitle } from '../hooks/usePageTitle';
import { fetchCategories, fetchProjects } from '../services/dataService';
import type { Category, Project } from '../types';
import { ProjectCard } from '../components/ProjectCard';

const PAGE_SIZE = 9;

export function ProjectsPage() {
  usePageTitle('Our Projects', 'Explore JM INTERIOR residential & commercial interior design projects with transparent pricing.');
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';

  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchProjects(activeCategory).then(({ projects: data, isDemoFallback }) => {
      setProjects(data);
      setIsDemo(isDemoFallback);
      setPage(1);
      setLoading(false);
    });
  }, [activeCategory]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [projects, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / PAGE_SIZE));
  const paginated = filteredProjects.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="animate-fade-in">
      <section className="border-b border-[#E6DDD0] bg-[#F2EDE4]/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6F47]">Portfolio</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#2C2520] sm:text-5xl">
            Our Interior Projects
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#6E655E]">
            Browse completed modular kitchens, living halls, bedrooms, wardrobes, and turnkey
            interiors—each with transparent project pricing and material details.
          </p>
          {isDemo && (
            <div className="mt-4 inline-flex items-center rounded-lg border border-[#8B6F47]/30 bg-white px-3.5 py-2 text-xs text-[#5C472B]">
              Displaying sample demonstration projects until live projects are uploaded by the admin.
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Search & Category Filters */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E655E]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search by title, city, or keyword..."
              className="w-full rounded-xl border border-[#E6DDD0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#2C2520] placeholder-[#6E655E]/70 focus:border-[#8B6F47] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#8B6F47]" />
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                activeCategory === 'all'
                  ? 'bg-[#8B6F47] text-white'
                  : 'bg-[#F2EDE4] text-[#2C2520] hover:bg-[#E6DDD0]'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.categoryId}
                type="button"
                onClick={() => setSearchParams({ category: cat.categoryId })}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  activeCategory === cat.categoryId
                    ? 'bg-[#8B6F47] text-white'
                    : 'bg-[#F2EDE4] text-[#2C2520] hover:bg-[#E6DDD0]'
                }`}
              >
                {cat.categoryName}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 animate-pulse rounded-2xl bg-[#F2EDE4]" />
            ))}
          </div>
        ) : paginated.length === 0 ? (
          <div className="rounded-2xl border border-[#E6DDD0] bg-white p-12 text-center">
            <p className="font-serif text-xl text-[#2C2520]">No projects match your filter.</p>
            <p className="mt-1 text-sm text-[#6E655E]">Try selecting another category or clearing your search.</p>
          </div>
        ) : (
          <>
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {paginated.map((project) => (
                <ProjectCard key={project.projectId} project={project} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border border-[#E6DDD0] bg-white px-4 py-2 text-xs font-semibold text-[#2C2520] disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-xs text-[#6E655E]">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-[#E6DDD0] bg-white px-4 py-2 text-xs font-semibold text-[#2C2520] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
