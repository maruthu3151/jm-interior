import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PublicLayout } from './layouts/PublicLayout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailsPage } from './pages/ProjectDetailsPage';
import { BeforeAfterPage } from './pages/BeforeAfterPage';
import { GalleryPage } from './pages/GalleryPage';
import { ServicesPage } from './pages/ServicesPage';
import { BookAppointmentPage } from './pages/BookAppointmentPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { ClientDashboardPage } from './client/ClientDashboardPage';
import { AdminLayout } from './admin/AdminLayout';
import { AdminOverview } from './admin/AdminOverview';
import {
  AdminBeforeAfterAlbums,
  AdminProjectForm,
  AdminProjectsList,
} from './admin/AdminProjects';
import { AdminGallery } from './admin/AdminGallery';
import { AdminAppointments } from './admin/AdminAppointments';
import { AdminClients } from './admin/AdminClients';
import {
  AdminCategories,
  AdminProfilePage,
  AdminReviews,
  AdminSettingsAndLogs,
  AdminWebsiteContent,
} from './admin/AdminModerationAndContent';
import { AdminExports } from './admin/AdminExports';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public & Client Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:projectId" element={<ProjectDetailsPage />} />
            <Route path="/before-after" element={<BeforeAfterPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/book-appointment" element={<BookAppointmentPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/profile" element={<ClientDashboardPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-and-conditions" element={<TermsPage />} />
          </Route>

          {/* Protected Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="projects" element={<AdminProjectsList />} />
            <Route path="projects/new" element={<AdminProjectForm />} />
            <Route path="projects/edit/:projectId" element={<AdminProjectForm />} />
            <Route path="albums" element={<AdminBeforeAfterAlbums />} />
            <Route path="gallery" element={<AdminGallery />} />
            <Route path="clients" element={<AdminClients />} />
            <Route path="appointments" element={<AdminAppointments />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="content" element={<AdminWebsiteContent />} />
            <Route path="profile" element={<AdminProfilePage />} />
            <Route path="exports" element={<AdminExports />} />
            <Route path="settings" element={<AdminSettingsAndLogs />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
