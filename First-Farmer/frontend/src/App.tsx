import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './locales';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute, AdminRoute } from './components/auth/ProtectedRoute';

/**
 * Route-level code splitting keeps the first paint light: the shell, landing
 * page and auth screens ship immediately, while heavy routes (dashboard charts,
 * admin tools) load on demand. Each `lazy` chunk is fetched once and cached by
 * the browser, so subsequent navigation is instant.
 */
const LandingPage = lazy(() => import('./pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const AuthPages = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.AuthPages })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const RecommendationPage = lazy(() =>
  import('./pages/RecommendationPage').then((m) => ({ default: m.RecommendationPage }))
);
const CropLibraryPage = lazy(() =>
  import('./pages/CropLibraryPage').then((m) => ({ default: m.CropLibraryPage }))
);
const CropDetailPage = lazy(() => import('./pages/CropDetailPage').then((m) => ({ default: m.CropDetailPage })));
const CultivationListPage = lazy(() =>
  import('./pages/CultivationListPage').then((m) => ({ default: m.CultivationListPage }))
);
const PestDiseasePage = lazy(() => import('./pages/PestDiseasePage').then((m) => ({ default: m.PestDiseasePage })));
const HarvestingPage = lazy(() => import('./pages/HarvestingPage').then((m) => ({ default: m.HarvestingPage })));
const PostHarvestPage = lazy(() => import('./pages/PostHarvestPage').then((m) => ({ default: m.PostHarvestPage })));
const WeatherPage = lazy(() => import('./pages/WeatherPage').then((m) => ({ default: m.WeatherPage })));
const ChatbotPage = lazy(() => import('./pages/ChatbotPage').then((m) => ({ default: m.ChatbotPage })));
const LearningProgressPage = lazy(() =>
  import('./pages/LearningProgressPage').then((m) => ({ default: m.LearningProgressPage }))
);
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

const RouteFallback: React.FC = () => (
  <div className="flex min-h-[50vh] items-center justify-center">
    <div className="flex items-center gap-2.5 rounded-2xl border border-canopy-200/80 bg-white/80 px-4 py-3 shadow-botanical">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-canopy-600 border-t-transparent" />
      <span className="text-xs font-bold uppercase tracking-[0.16em] text-canopy-700">Loading</span>
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<AppLayout />}>
                {/* Public Pages */}
                <Route index element={<LandingPage />} />
                <Route path="login" element={<AuthPages initialMode="login" />} />
                <Route path="register" element={<AuthPages initialMode="register" />} />
                <Route path="recommendations" element={<RecommendationPage />} />
                <Route path="crops" element={<CropLibraryPage />} />
                <Route path="crops/:id" element={<CropDetailPage />} />
                <Route path="cultivation" element={<CultivationListPage />} />
                <Route path="cultivation/:id" element={<CropDetailPage />} />
                <Route path="pests-diseases" element={<PestDiseasePage />} />
                <Route path="harvesting" element={<HarvestingPage />} />
                <Route path="post-harvest" element={<PostHarvestPage />} />
                <Route path="weather" element={<WeatherPage />} />
                <Route path="chatbot" element={<ChatbotPage />} />

                {/* Protected User Pages */}
                <Route
                  path="dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="my-progress"
                  element={
                    <ProtectedRoute>
                      <LearningProgressPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />

                {/* Protected Admin Pages */}
                <Route
                  path="admin"
                  element={
                    <AdminRoute>
                      <AdminPage />
                    </AdminRoute>
                  }
                />

                {/* Catch-all redirect */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </Suspense>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
};

export default App;
