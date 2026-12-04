import type { GalleryItem, Project, ProjectAlbum, SiteSettings } from '../types';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  businessName: 'JM INTERIOR',
  tagline: 'Timeless Spaces Crafted with Natural Warmth & Precision',
  aboutIntro:
    'JM INTERIOR is a full-service interior design, modular kitchen, and custom furniture studio serving homeowners and businesses across Tamil Nadu, Bengaluru, and Kerala. We blend architectural clarity with warm natural materials to create spaces that feel effortlessly yours.',
  vision:
    'To be South India’s most trusted interior design partner, known for transparent pricing, enduring craftsmanship, and spaces that elevate everyday living.',
  mission:
    'To deliver bespoke, functional, and sustainable interiors on schedule—combining factory-finish modular precision with skilled artisanal woodworking.',
  workApproach:
    'Every project begins with a personal consultation and site measurement, followed by 3D visualization, transparent material selection, factory-grade fabrication, and supervised on-site installation.',
  qualityPromise:
    'We use BWP/BWR marine-grade plywood, HDHMR boards, E0/E1 low-emission laminates, soft-close Hettich/Blum hardware, and seasoned hardwood backed by strict quality checks.',
  phone: '+91 73585 49554',
  whatsappNumber: '917358549554',
  email: 'contact@jminterior.in',
  address: 'Serving Tamil Nadu, Bengaluru (Karnataka) & Kerala',
  serviceLocations: ['Tamil Nadu', 'Bengaluru (Karnataka)', 'Kerala'],
  workingHours: 'Monday – Saturday: 9:30 AM – 7:00 PM',
};

/**
 * Temporary demonstration content shown only when no live projects exist in Firestore
 * or before Firebase is connected. Clearly badged as "Sample Showcase" in the UI.
 */
export const DEMO_PROJECTS: Project[] = [
  {
    projectId: 'demo-modular-kitchen-chennai',
    title: 'Warm Oak & Matte Cream Modular Kitchen',
    categoryId: 'modular-kitchen',
    categoryName: 'Modular Kitchen',
    description:
      'L-shaped ergonomic modular kitchen featuring fluted natural oak tall units, anti-scratch matte acrylic shutters, quartz countertop, and Blum soft-close tandem drawers.',
    city: 'Chennai',
    state: 'Tamil Nadu',
    location: 'Anna Nagar, Chennai',
    price: '₹3,85,000',
    priceType: 'starting',
    materials: ['BWP Marine Ply', 'Natural Oak Veneer', 'Quartz Stone', 'Blum Hardware'],
    duration: '45 Days',
    completionDate: '2025-11-15',
    status: 'completed',
    coverImage:
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=80',
    published: true,
    isDemo: true,
    likeCount: 24,
    averageRating: 4.9,
    ratingCount: 12,
  },
  {
    projectId: 'demo-living-hall-bengaluru',
    title: 'Minimalist Teak & Linen Living Hall',
    categoryId: 'living-hall',
    categoryName: 'Living Hall',
    description:
      'Contemporary open-plan living room designed with custom teakwood slat panelling, floating console, concealed warm cove lighting, and bespoke upholstered seating.',
    city: 'Bengaluru',
    state: 'Karnataka',
    location: 'Indiranagar, Bengaluru',
    price: '₹4,50,000 - ₹5,20,000',
    priceType: 'range',
    materials: ['Seasoned Teak', 'HDHMR Fluted Panels', 'Italian Marble Cladding', 'LED Cove'],
    duration: '35 Days',
    completionDate: '2025-10-20',
    status: 'completed',
    coverImage:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
    published: true,
    isDemo: true,
    likeCount: 19,
    averageRating: 4.8,
    ratingCount: 9,
  },
  {
    projectId: 'demo-master-bedroom-kochi',
    title: 'Serene Cane & Walnut Master Suite',
    categoryId: 'bedroom',
    categoryName: 'Bedroom',
    description:
      'Calm coastal-inspired master bedroom with woven rattan wardrobe inserts, custom walnut platform bed, and warm brass reading sconces.',
    city: 'Kochi',
    state: 'Kerala',
    location: 'Panampilly Nagar, Kochi',
    price: '₹3,10,000',
    priceType: 'fixed',
    materials: ['Walnut Veneer', 'Natural Rattan Cane', 'BWR Plywood', 'Hettich Sliding'],
    duration: '30 Days',
    completionDate: '2025-09-12',
    status: 'completed',
    coverImage:
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
    published: true,
    isDemo: true,
    likeCount: 16,
    averageRating: 4.9,
    ratingCount: 7,
  },
];

export const DEMO_ALBUMS: Record<string, ProjectAlbum> = {
  'demo-modular-kitchen-chennai': {
    albumId: 'demo-album-1',
    projectId: 'demo-modular-kitchen-chennai',
    beforeImages: [
      {
        id: 'b1',
        url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
        caption: 'Bare civil shell & plumbing layout before modular installation',
      },
    ],
    afterImages: [
      {
        id: 'a1',
        url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=80',
        caption: 'Completed Warm Oak & Matte Cream Modular Kitchen',
      },
    ],
    additionalImages: [
      {
        id: 'add1',
        url: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=80',
        caption: 'Island counter & breakfast bar detail',
      },
    ],
  },
};

export const DEMO_GALLERY: GalleryItem[] = [
  {
    imageId: 'demo-gal-1',
    title: 'Scandinavian Cream Kitchen',
    description: 'Clean handleless cabinetry with warm under-cabinet task lighting.',
    category: 'Modular Kitchen',
    imageURL: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80',
    published: true,
    isDemo: true,
  },
  {
    imageId: 'demo-gal-2',
    title: 'Bespoke Living Lounge',
    description: 'Layered beige textures with custom oak coffee table.',
    category: 'Living Hall',
    imageURL: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',
    published: true,
    isDemo: true,
  },
  {
    imageId: 'demo-gal-3',
    title: 'Walk-In Wardrobe Suite',
    description: 'Fluted glass doors with warm sensor-activated LED strips.',
    category: 'Wardrobes',
    imageURL: 'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&w=900&q=80',
    published: true,
    isDemo: true,
  },
  {
    imageId: 'demo-gal-4',
    title: 'Executive Home Office',
    description: 'Ergonomic solid-wood desk with acoustic wall panelling.',
    category: 'Office Interior',
    imageURL: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80',
    published: true,
    isDemo: true,
  },
];

export const TESTIMONIALS = [
  {
    name: 'Karthik Subramanian',
    location: 'Chennai, Tamil Nadu',
    project: '3 BHK Full Home Interior',
    quote:
      'JM INTERIOR transformed our apartment with remarkable attention to detail. Their modular kitchen finish and transparent billing gave us complete peace of mind.',
    rating: 5,
  },
  {
    name: 'Ananya Menon',
    location: 'Kochi, Kerala',
    project: 'Custom Furniture & Living Hall',
    quote:
      'From 3D concepts to final handover, the team respected every timeline. The teakwood dining set and cane wardrobes look straight out of an architecture magazine.',
    rating: 5,
  },
  {
    name: 'Raghavendra Rao',
    location: 'Bengaluru, Karnataka',
    project: 'Modular Kitchen & Wardrobes',
    quote:
      'Clean execution, genuine marine plywood, and zero hidden charges. Their site supervisor kept us updated every single week.',
    rating: 5,
  },
];
