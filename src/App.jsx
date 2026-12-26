import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { LoadingState } from './components/EmptyState';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { TranslatorChatPage } from './pages/TranslatorChatPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { LocalGuidePage } from './pages/LocalGuidePage';
import { BookmarksPage } from './pages/BookmarksPage';
import { AdminPlacesPage } from './pages/AdminPlacesPage';
import { AdminTaxonomyPage } from './pages/AdminTaxonomyPage';
import { AdminMediaPage } from './pages/AdminMediaPage';
import { ProfilePage } from './pages/ProfilePage';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <LoadingState label="Restoring session…" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <LoadingState label="Loading IndoFriendly…" />
      </div>
    );
  }
  if (user) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin/places' : '/dashboard'} replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <RegisterPage />
          </PublicOnlyRoute>
        }
      />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/guide" element={<LocalGuidePage />} />
        <Route path="/profile" element={<ProfilePage />} />

        {/* Student-only routes */}
        <Route
          path="/translator"
          element={
            <ProtectedRoute roles={['STUDENT']}>
              <TranslatorChatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assistant"
          element={
            <ProtectedRoute roles={['STUDENT']}>
              <AiAssistantPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookmarks"
          element={
            <ProtectedRoute roles={['STUDENT']}>
              <BookmarksPage />
            </ProtectedRoute>
          }
        />

        {/* Admin-only routes */}
        <Route
          path="/admin/places"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminPlacesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/taxonomy"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminTaxonomyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/media"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminMediaPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
