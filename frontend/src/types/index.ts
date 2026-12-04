export type UserRole = 'client' | 'admin';

export interface UserProfile {
  uid: string;
  name: string;
  phoneNumber: string;
  email: string;
  address: string;
  city: string;
  state: string;
  photoURL: string;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
  lastLoginAt?: string;
}

export type PriceType = 'fixed' | 'starting' | 'range';
export type ProjectStatus = 'completed' | 'in_progress' | 'upcoming';

export interface Project {
  projectId: string;
  title: string;
  categoryId: string;
  categoryName?: string;
  description: string;
  city: string;
  state: string;
  location: string;
  price: string;
  priceType: PriceType;
  materials: string[];
  duration: string;
  completionDate: string;
  status: ProjectStatus;
  coverImage: string;
  published: boolean;
  isDemo?: boolean;
  likeCount?: number;
  averageRating?: number;
  ratingCount?: number;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
}

export interface AlbumImage {
  id: string;
  url: string;
  caption?: string;
  storagePath?: string;
}

export interface ProjectAlbum {
  albumId: string;
  projectId: string;
  beforeImages: AlbumImage[];
  afterImages: AlbumImage[];
  additionalImages: AlbumImage[];
  createdAt?: string;
  updatedAt?: string;
}

export interface GalleryItem {
  imageId: string;
  title: string;
  description: string;
  category: string;
  imageURL: string;
  storagePath?: string;
  published: boolean;
  isDemo?: boolean;
  uploadedBy?: string;
  createdAt?: string;
}

export interface Category {
  categoryId: string;
  categoryName: string;
  description: string;
  icon?: string;
  createdAt?: string;
}

export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface RescheduleRequest {
  requestedDate: string;
  requestedTime: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
}

export interface Appointment {
  appointmentId: string;
  clientId: string;
  clientName: string;
  phoneNumber: string;
  email: string;
  date: string;
  time: string;
  city: string;
  state: string;
  service: string;
  description: string;
  additionalMessage?: string;
  status: AppointmentStatus;
  rescheduleRequest?: RescheduleRequest | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectComment {
  commentId: string;
  projectId: string;
  clientId: string;
  clientName: string;
  comment: string;
  moderationStatus: 'approved' | 'hidden';
  createdAt?: string;
  updatedAt?: string;
}

export interface SiteSettings {
  businessName: string;
  tagline: string;
  aboutIntro: string;
  vision: string;
  mission: string;
  workApproach: string;
  qualityPromise: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  serviceLocations: string[];
  workingHours: string;
}

export interface AdminDashboardStats {
  totalClients: number;
  totalProjects: number;
  totalGalleryImages: number;
  totalAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  totalLikes: number;
  averageRating: number;
}
