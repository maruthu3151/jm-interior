import { Link } from 'react-router-dom';
import { Heart, MapPin, Star, ArrowUpRight } from 'lucide-react';
import type { Project } from '../types';

export function formatPriceLabel(price: string, priceType: Project['priceType']): string {
  if (!price) return 'Contact for Quote';
  if (priceType === 'starting') return `Starting from ${price}`;
  if (priceType === 'range') return price;
  return `${price} (Fixed)`;
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      to={`/projects/${project.projectId}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6DDD0] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F2EDE4]">
        <img
          src={project.coverImage}
          alt={project.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#FAF8F5]/95 px-3 py-1 text-xs font-semibold text-[#2C2520] shadow-sm backdrop-blur-sm">
            {project.categoryName || project.categoryId}
          </span>
          {project.isDemo && (
            <span className="rounded-full bg-[#8B6F47]/90 px-2.5 py-1 text-[11px] font-medium text-white">
              Sample Showcase
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-serif text-xl font-semibold text-[#2C2520] group-hover:text-[#8B6F47] transition-colors line-clamp-2">
            {project.title}
          </h3>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-[#8B6F47] opacity-0 transition-opacity group-hover:opacity-100" />
        </div>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#6E655E]">
          <MapPin className="h-3.5 w-3.5 text-[#8B6F47]" />
          {project.location || `${project.city}, ${project.state}`}
        </p>

        <p className="mt-3 line-clamp-2 text-sm text-[#6E655E] leading-relaxed">
          {project.description}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-[#F2EDE4] pt-3.5">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6E655E]">
                Project Estimate
              </span>
              <span className="text-sm font-bold text-[#5C472B]">
                {formatPriceLabel(project.price, project.priceType)}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs text-[#6E655E]">
              <span className="inline-flex items-center gap-1">
                <Heart className="h-3.5 w-3.5 text-[#8B6F47]" />
                {project.likeCount ?? 0}
              </span>
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-[#C4A47C] text-[#C4A47C]" />
                {project.averageRating ? project.averageRating.toFixed(1) : 'New'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
