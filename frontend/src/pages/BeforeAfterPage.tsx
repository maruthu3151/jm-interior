import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePageTitle } from '../hooks/usePageTitle';
import { fetchProjectDetail, fetchProjects } from '../services/dataService';
import type { Project, ProjectAlbum } from '../types';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';

interface ProjectWithAlbum {
  project: Project;
  album: ProjectAlbum;
}

export function BeforeAfterPage() {
  usePageTitle('Before & After Projects', 'Compare raw spaces with completed JM INTERIOR transformations.');
  const [items, setItems] = useState<ProjectWithAlbum[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { projects } = await fetchProjects();
      const loaded: ProjectWithAlbum[] = [];
      for (const proj of projects) {
        const detail = await fetchProjectDetail(proj.projectId);
        if (detail.album && detail.album.beforeImages.length > 0 && detail.album.afterImages.length > 0) {
          loaded.push({ project: proj, album: detail.album });
        }
      }
      setItems(loaded);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="animate-fade-in">
      <section className="border-b border-[#E6DDD0] bg-[#F2EDE4]/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6F47]">
            Transformations
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#2C2520] sm:text-5xl">
            Before & After Showcase
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#6E655E]">
            Use the interactive slider or side-by-side toggle to inspect how we transform bare sites
            into refined living spaces.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
        {loading ? (
          <div className="h-96 animate-pulse rounded-2xl bg-[#F2EDE4]" />
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-[#E6DDD0] bg-white p-12 text-center">
            <p className="font-serif text-xl text-[#2C2520]">
              No Before & After albums are published yet.
            </p>
          </div>
        ) : (
          items.map(({ project, album }) => (
            <div
              key={project.projectId}
              className="rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8B6F47]">
                    {project.categoryName || project.categoryId} • {project.location}
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#2C2520]">
                    {project.title}
                  </h2>
                </div>
                <Link
                  to={`/projects/${project.projectId}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6DDD0] px-4 py-2 text-xs font-semibold text-[#2C2520] hover:border-[#8B6F47]"
                >
                  View Full Project
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <BeforeAfterSlider
                beforeUrl={album.beforeImages[0].url}
                afterUrl={album.afterImages[0].url}
                beforeCaption={album.beforeImages[0].caption}
                afterCaption={album.afterImages[0].caption}
              />
            </div>
          ))
        )}
      </section>
    </div>
  );
}
