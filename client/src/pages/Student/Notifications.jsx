import React, { useEffect } from 'react';
import useNotificationStore from '../../store/notificationStore';
import { formatDate } from '../../utils/formatDate';
import { Bell, CheckSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const NotificationsHistory = () => {
  const { notifications, fetchNotifications, markAsRead, loading } = useNotificationStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleNotificationClick = (id, requestId, isRead) => {
    if (!isRead) markAsRead(id);
    if (requestId) {
      navigate(`/student/requests/${requestId}`);
    }
  };

  if (loading) return <div className="p-8">Loading notifications...</div>;

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center">
          <Bell className="mr-3 text-blue-600" size={32} /> Notification Inbox
        </h1>
        <p className="text-gray-500 mt-2">View all your historical notifications and alerts.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {notifications.length === 0 ? (
           <div className="p-12 text-center text-gray-500 flex flex-col items-center">
             <CheckSquare size={48} className="text-gray-300 mb-4" />
             <p className="font-semibold text-lg text-gray-600">You're all caught up!</p>
             <p className="text-sm">No notifications in your history.</p>
           </div>
          ) : (
            notifications.map((notif) => (
              <div 
                key={notif._id} 
                onClick={() => handleNotificationClick(notif._id, notif.requestId, notif.isRead)}
                className={`p-6 cursor-pointer hover:bg-gray-50 transition-colors flex items-start ${notif.isRead ? 'opacity-70 bg-white' : 'bg-blue-50/40'}`}
              >
                <div className={`mt-1 w-3 h-3 rounded-full flex-shrink-0 mr-4 ${notif.isRead ? 'bg-transparent border border-gray-300' : 'bg-blue-500'}`}></div>
                <div className="flex-1">
                  <p className={`text-gray-800 ${notif.isRead ? '' : 'font-semibold'}`}>
                    {notif.message}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-gray-500">{formatDate(notif.createdAt)}</span>
                    {notif.requestId && (
                      <span className="text-blue-600 font-medium hover:underline">View Request &rarr;</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsHistory;
