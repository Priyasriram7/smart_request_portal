import React, { useState, useRef, useEffect } from 'react';
import { Bell } from 'lucide-react';
import useNotificationStore from '../store/notificationStore';
import { formatDate } from '../utils/formatDate';

const NotificationBell = () => {
  const { notifications, unreadCount, markAsRead } = useNotificationStore();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (id, requestId) => {
    markAsRead(id);
    setIsOpen(false);
    // Ideally we would trigger a navigation to the request here, but for now we just mark as read
    if (requestId) {
      window.location.href = `/student/requests/${requestId}`;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition relative outline-none focus:ring-2 focus:ring-blue-300"
      >
        <Bell size={20} className="text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl z-50 border border-gray-100 max-h-96 overflow-y-auto">
          <div className="py-3 px-4 bg-gray-50 border-b border-gray-100 rounded-t-lg">
            <h3 className="text-sm font-semibold text-gray-800">Notifications</h3>
          </div>
          <div className="py-2">
            {notifications.length === 0 ? (
              <p className="px-4 py-3 text-sm text-gray-500 text-center">No notifications yet.</p>
            ) : (
              notifications.map((notif) => (
                <div 
                  key={notif._id}
                  onClick={() => handleNotificationClick(notif._id, notif.requestId)}
                  className={`px-4 py-3 border-b border-gray-50 hover:bg-blue-50 cursor-pointer transition-colors ${notif.isRead ? 'opacity-60 bg-white' : 'bg-blue-50/30'}`}
                >
                  <p className={`text-sm ${notif.isRead ? 'text-gray-600' : 'text-gray-800 font-medium'}`}>
                    {notif.message}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">{formatDate(notif.createdAt)}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
