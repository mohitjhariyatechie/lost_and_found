import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, NavLink } from 'react-router-dom';
import { fetchNotifications } from '../services/notifications.js';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';

const navLinkClass = ({ isActive }) =>
  `flex items-center justify-between rounded-[20px] px-4 py-3 text-sm font-semibold transition ${
    isActive
      ? 'bg-primary text-white shadow-glow'
      : 'text-muted hover:bg-surfaceAlt/75 hover:text-text'
  }`;

export const AppShell = ({ children }) => {
  const { user, logout, isAdmin } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const notificationsQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: fetchNotifications,
    staleTime: 30_000
  });

  const primaryRoutes = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/items', label: 'Items' },
    { to: '/claims', label: 'Claims' },
    { to: '/notifications', label: 'Notifications' }
  ];
  const adminRoutes = [
    { to: '/admin', label: 'Admin overview' },
    { to: '/admin/items', label: 'Admin items' },
    { to: '/admin/claims', label: 'Claim queue' }
  ];

  const closeSidebar = () => setIsSidebarOpen(false);
  const unreadNotifications =
    notificationsQuery.data?.filter((notification) => !notification.isRead).length || 0;

  return (
    <div className="min-h-screen bg-background">
      {isSidebarOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-backdrop/40 backdrop-blur-sm lg:hidden"
          onClick={closeSidebar}
          aria-label="Close navigation"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-80 flex-col overflow-hidden border-r border-border/70 bg-surface/92 px-5 py-6 shadow-lift backdrop-blur transition-transform duration-300 lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <Link to={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-3 text-text" onClick={closeSidebar}>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-lg font-extrabold text-white shadow-glow">
              k
            </span>
            <span>
              <span className="block text-xl font-extrabold tracking-tight">khojAI</span>
              <span className="block text-xs uppercase tracking-[0.22em] text-muted">
                recovery workspace
              </span>
            </span>
          </Link>

          <button type="button" className="btn-ghost px-3 lg:hidden" onClick={closeSidebar}>
            Close
          </button>
        </div>

        <div className="panel noise-mask mt-8 p-5">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-lg font-extrabold text-primary">
              {user?.fullName?.charAt(0) || 'U'}
            </span>
            <div>
              <div className="font-semibold text-text">{user?.fullName}</div>
              <div className="text-sm text-muted">
                {user?.role} · {user?.rollNumber}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex-1 overflow-y-auto pr-1">
          <nav className="space-y-3">
            <div>
              <div className="mb-3 px-4 text-xs font-semibold uppercase tracking-[0.22em] text-muted">
                Workspace
              </div>
              <div className="space-y-2">
                {primaryRoutes.map((route) => (
                  <NavLink key={route.to} to={route.to} className={navLinkClass} onClick={closeSidebar}>
                    <span className="flex items-center gap-2">
                      <span>{route.label}</span>
                      {route.to === '/notifications' && unreadNotifications > 0 ? (
                        <span
                          className="inline-flex h-2.5 w-2.5 rounded-full bg-red-500 shadow-[0_0_0_4px_rgba(239,68,68,0.16)]"
                          aria-label={`${unreadNotifications} unread notifications`}
                          title={`${unreadNotifications} unread notifications`}
                        />
                      ) : null}
                    </span>
                    <span className="text-[0.72rem] uppercase tracking-[0.18em] opacity-75">go</span>
                  </NavLink>
                ))}
              </div>
            </div>

            {isAdmin ? (
              <div>
                <div className="mb-3 px-4 pt-3 text-xs font-semibold uppercase tracking-[0.22em] text-muted">
                  Operations
                </div>
                <div className="space-y-2">
                  {adminRoutes.map((route) => (
                    <NavLink key={route.to} to={route.to} className={navLinkClass} onClick={closeSidebar}>
                      <span>{route.label}</span>
                      <span className="text-[0.72rem] uppercase tracking-[0.18em] opacity-75">ops</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            ) : null}
          </nav>
        </div>

        <div className="mt-6 shrink-0 border-t border-border/70 pt-4">
          <div className="space-y-3">
          <ThemeToggle />
          <button type="button" className="btn-secondary w-full" onClick={logout}>
            Logout
          </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-80">
        <header className="sticky top-0 z-20 border-b border-border/70 bg-background/80 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button type="button" className="btn-secondary px-4 lg:hidden" onClick={() => setIsSidebarOpen(true)}>
                Menu
              </button>
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">
                  AI-assisted operations
                </div>
                <div className="text-lg font-bold text-text">Campus lost-and-found workspace</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link className="btn-primary hidden sm:inline-flex" to="/items/new">
                New Report
              </Link>
              <ThemeToggle compact />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
};
