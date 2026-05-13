import { useMemo } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell.jsx';
import { LoadingState } from './components/LoadingState.jsx';
import { RequireAuth } from './components/RequireAuth.jsx';
import { useAuth } from './features/auth/AuthContext.jsx';
import { AdminClaimsPage } from './pages/AdminClaimsPage.jsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.jsx';
import { AdminItemsPage } from './pages/AdminItemsPage.jsx';
import { ClaimsPage } from './pages/ClaimsPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { ItemDetailPage } from './pages/ItemDetailPage.jsx';
import { ItemFormPage } from './pages/ItemFormPage.jsx';
import { ItemsPage } from './pages/ItemsPage.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { NotificationsPage } from './pages/NotificationsPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';

const ShellLayout = () => (
  <AppShell>
    <Outlet />
  </AppShell>
);

const getDefaultHomeRoute = (user) => (user?.role === 'admin' ? '/admin' : '/dashboard');

const HomeRoute = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <LoadingState
        fullScreen
        title="Loading khojAI"
        description="Checking your session and preparing the right workspace."
      />
    );
  }

  if (isAuthenticated) {
    return <Navigate to={getDefaultHomeRoute(user)} replace />;
  }

  return <LandingPage />;
};

const PublicOnlyRoute = ({ children }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <LoadingState
        fullScreen
        title="Restoring access"
        description="Please wait while khojAI checks your current session."
      />
    );
  }

  if (isAuthenticated) {
    return <Navigate to={getDefaultHomeRoute(user)} replace />;
  }

  return children;
};

const HomeRedirect = () => {
  const { user } = useAuth();
  const homeRoute = useMemo(() => (user?.role === 'admin' ? '/admin' : '/dashboard'), [user]);

  return <Navigate to={homeRoute} replace />;
};

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRoute />} />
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
      <Route element={<RequireAuth />}>
        <Route element={<ShellLayout />}>
          <Route path="/app" element={<HomeRedirect />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/items" element={<ItemsPage />} />
          <Route path="/items/new" element={<ItemFormPage />} />
          <Route path="/items/:itemId" element={<ItemDetailPage />} />
          <Route path="/claims" element={<ClaimsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
      </Route>
      <Route element={<RequireAuth adminOnly />}>
        <Route element={<ShellLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/items" element={<AdminItemsPage />} />
          <Route path="/admin/claims" element={<AdminClaimsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
