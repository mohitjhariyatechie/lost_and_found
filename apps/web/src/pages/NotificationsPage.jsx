import { useMutation, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { queryClient } from '../lib/queryClient.js';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead
} from '../services/notifications.js';

export const NotificationsPage = () => {
  const notificationsQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: fetchNotifications
  });
  const markAllMutation = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] })
  });

  const markOneMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] })
  });

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow="Notifications"
        title="Stay updated on matches and claims"
        description="This center shows match suggestions, claim decisions, and handover updates."
        actions={
          <button
            className="btn-secondary"
            type="button"
            onClick={() => markAllMutation.mutate()}
            disabled={markAllMutation.isPending}
          >
            Mark all read
          </button>
        }
      />

      {notificationsQuery.isLoading ? (
        <LoadingState
          title="Loading notifications"
          description="Fetching match suggestions, claim decisions, and handover updates."
        />
      ) : notificationsQuery.data?.length ? (
        <div className="space-y-4">
          {notificationsQuery.data.map((notification) => (
            <div
              key={notification._id}
              className={`panel noise-mask flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between ${
                notification.isRead ? 'opacity-70' : ''
              }`}
            >
              <div className="max-w-3xl">
                <div className="flex items-center gap-3">
                  {!notification.isRead ? <span className="k-badge">new</span> : null}
                  <h2 className="text-lg font-bold text-text">{notification.title}</h2>
                </div>
                <p className="mt-2 text-sm leading-7 text-muted">{notification.message}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                {notification.linkPath ? (
                  <Link className="btn-ghost" to={notification.linkPath}>
                    Open
                  </Link>
                ) : null}
                {!notification.isRead ? (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => markOneMutation.mutate(notification._id)}
                  >
                    Mark Read
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No notifications yet"
          description="Notifications will appear here when new matches, claim decisions, or handover events happen."
        />
      )}
    </div>
  );
};
