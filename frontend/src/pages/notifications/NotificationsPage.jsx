import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Bell,
  CheckCheck,
  Trash2,
  CheckCircle2,
  ShieldAlert,
  Info,
  CreditCard,
  Send,
  AlertTriangle,
} from 'lucide-react';
import {
  fetchNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from '../../features/notifications/notificationSlice';
import { addToast } from '../../features/ui/uiSlice';
import { formatDateTime } from '../../utils/formatters';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const NotificationsPage = () => {
  const dispatch = useDispatch();
  const { notifications, unreadCount, isLoading } = useSelector(
    (state) => state.notifications
  );

  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'unread' | 'read'

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleMarkAsRead = (id) => {
    dispatch(markNotificationAsRead(id));
  };

  const handleMarkAllRead = async () => {
    const result = await dispatch(markAllNotificationsAsRead());
    if (markAllNotificationsAsRead.fulfilled.match(result)) {
      dispatch(
        addToast({
          type: 'success',
          title: 'All Caught Up',
          message: 'All notifications marked as read.',
        })
      );
    }
  };

  const handleDelete = (id) => {
    dispatch(deleteNotification(id));
  };

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === 'unread') return !n.isRead;
    if (activeFilter === 'read') return n.isRead;
    return true;
  });

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'SECURITY':
      case 'AUTH':
        return <ShieldAlert className="w-5 h-5 text-amber-400" />;
      case 'TRANSFER':
        return <Send className="w-5 h-5 text-emerald-400" />;
      case 'ACCOUNT':
        return <CreditCard className="w-5 h-5 text-[#D62839]" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  return (
    <div className="space-y-6 select-none max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-bold text-[#F7FAFF] tracking-tight">
              Security & Banking Alerts
            </h2>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#D62839] text-white">
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="text-xs text-[#94B4DB] mt-0.5">
            Real-time updates regarding your account activities, logins, and transfers.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllRead}
            icon={CheckCheck}
            className="text-xs"
          >
            Mark All as Read
          </Button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 p-1 bg-[#0D274D] rounded-xl border border-[#1E4578] w-fit shadow-sm">
        <button
          type="button"
          onClick={() => setActiveFilter('all')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeFilter === 'all'
              ? 'bg-[#D62839] text-white shadow-sm'
              : 'text-[#94B4DB] hover:text-white'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('unread')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeFilter === 'unread'
              ? 'bg-[#D62839] text-white shadow-sm'
              : 'text-[#94B4DB] hover:text-white'
          }`}
        >
          Unread ({unreadCount})
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('read')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            activeFilter === 'read'
              ? 'bg-[#D62839] text-white shadow-sm'
              : 'text-[#94B4DB] hover:text-white'
          }`}
        >
          Read ({Math.max(0, notifications.length - unreadCount)})
        </button>
      </div>

      {/* Notification Items List */}
      <Card>
        <CardContent className="p-0">
          {isLoading && notifications.length === 0 ? (
            <LoadingSpinner message="Checking for alerts..." />
          ) : filteredNotifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title={
                activeFilter === 'unread'
                  ? 'No unread alerts'
                  : 'You have no alerts'
              }
              description={
                activeFilter === 'unread'
                  ? 'You are all caught up with your banking notifications.'
                  : 'Security alerts and transaction updates will appear here in real time.'
              }
              className="m-6"
            />
          ) : (
            <div className="divide-y divide-[#1E4578]">
              {filteredNotifications.map((notif) => {
                const notifId = notif.id || notif._id;
                return (
                  <div
                    key={notifId}
                    className={`p-4 sm:p-5 flex items-start gap-4 transition-colors ${
                      !notif.isRead ? 'bg-[#12325E]/60 hover:bg-[#12325E]' : 'hover:bg-[#12325E]/30'
                    }`}
                  >
                    <div className="p-2.5 rounded-xl bg-[#081526] border border-[#1E4578] shadow-sm flex-shrink-0 mt-0.5">
                      {getNotificationIcon(notif.type)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-[#F7FAFF] truncate">
                          {notif.title}
                        </h4>
                        {!notif.isRead && (
                          <span className="w-2 h-2 rounded-full bg-[#D62839] flex-shrink-0" />
                        )}
                        <span className="ml-auto text-[10px] text-[#94B4DB] whitespace-nowrap">
                          {formatDateTime(notif.createdAt)}
                        </span>
                      </div>

                      <p className="text-xs text-[#94B4DB] mt-1 leading-relaxed">
                        {notif.message}
                      </p>

                      <div className="flex items-center gap-3 mt-3">
                        {!notif.isRead && (
                          <button
                            type="button"
                            onClick={() => handleMarkAsRead(notifId)}
                            className="text-[11px] font-bold text-emerald-400 hover:underline inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Mark as Read
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDelete(notifId)}
                          className="text-[11px] font-medium text-[#94B4DB] hover:text-[#D62839] hover:underline inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default NotificationsPage;
