import { apiRequest } from './api';
import type { Category, GalleryItem, Project, ProjectAlbum, SiteSettings } from '../types';
import {
  DEMO_ALBUMS,
  DEMO_GALLERY,
  DEMO_PROJECTS,
  DEFAULT_SITE_SETTINGS,
} from '../utils/demoData';
import { DEFAULT_CATEGORIES as FALLBACK_CATEGORIES } from '../utils/constants';

export async function fetchProjects(categoryId?: string): Promise<{ projects: Project[]; isDemoFallback: boolean }> {
  try {
    const query = categoryId && categoryId !== 'all' ? `?categoryId=${encodeURIComponent(categoryId)}` : '';
    const data = await apiRequest<{ projects: Project[] }>(`/public/projects${query}`);
    if (data.projects && data.projects.length > 0) {
      return { projects: data.projects, isDemoFallback: false };
    }
  } catch {
    // Fallback to clearly badged demo data if backend/Firebase is not yet configured
  }

  const filtered =
    categoryId && categoryId !== 'all'
      ? DEMO_PROJECTS.filter((p) => p.categoryId === categoryId)
      : DEMO_PROJECTS;
  return { projects: filtered, isDemoFallback: true };
}

export async function fetchProjectDetail(
  projectId: string
): Promise<{ project: Project | null; album: ProjectAlbum | null }> {
  try {
    return await apiRequest<{ project: Project; album: ProjectAlbum | null }>(
      `/public/projects/${encodeURIComponent(projectId)}`
    );
  } catch {
    const demo = DEMO_PROJECTS.find((p) => p.projectId === projectId) || null;
    const album = DEMO_ALBUMS[projectId] || null;
    return { project: demo, album };
  }
}

export async function fetchGallery(category?: string): Promise<{ items: GalleryItem[]; isDemoFallback: boolean }> {
  try {
    const query = category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : '';
    const data = await apiRequest<{ items: GalleryItem[] }>(`/public/gallery${query}`);
    if (data.items && data.items.length > 0) {
      return { items: data.items, isDemoFallback: false };
    }
  } catch {
    // Fallback to demo gallery
  }

  const filtered =
    category && category !== 'all'
      ? DEMO_GALLERY.filter((item) => item.category === category)
      : DEMO_GALLERY;
  return { items: filtered, isDemoFallback: true };
}

export async function fetchCategories(): Promise<Category[]> {
  try {
    const data = await apiRequest<{ categories: Category[] }>('/public/categories');
    if (data.categories && data.categories.length > 0) {
      return data.categories;
    }
  } catch {
    // Fallback
  }
  return FALLBACK_CATEGORIES;
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    return await apiRequest<SiteSettings>('/public/site-settings');
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}
