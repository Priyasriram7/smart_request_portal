import React, { useEffect, useRef, useState } from 'react';
import useAuthStore from '../store/authStore';
import useNotificationStore from '../store/notificationStore';
import NotificationBell from './NotificationBell';
import { User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuthStore();
  const { fetchNotifications } = useNotificationStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (user && (user.role === 'student' || user.role === 'staff')) {
      fetchNotifications();
    }
  }, [user, fetchNotifications]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);



  if (!user) return null;

  return (
    <div className="bg-white/80 backdrop-blur-md border-b border-slate-200/60 px-8 py-3.5 flex justify-between items-center z-20 sticky top-0 animate-fade-in group/nav">
      <div className="flex items-center space-x-2">
        <div className="w-1.5 h-6 bg-blue-600 rounded-full group-hover/nav:h-8 transition-all" />
        <h1 className="text-sm font-medium text-slate-500">
          Welcome back, <span className="text-slate-900 font-bold tracking-tight uppercase">{user.name}</span>
        </h1>
      </div>
      <div className="flex items-center space-x-5">
        {(user.role === 'student' || user.role === 'staff') && <NotificationBell />}
        
        <div className="relative" ref={dropdownRef}>
          <button
            id="profile-avatar-btn"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center space-x-3 p-1 pr-3 rounded-full hover:bg-slate-100 transition-all focus:outline-none ring-1 ring-slate-200"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-500/20 active:scale-90 transition-transform">
              <span className="text-white font-bold text-sm">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="hidden md:flex flex-col items-start leading-tight">
               <span className="text-[11px] font-bold text-slate-900 uppercase">{user.role}</span>
               <span className="text-[10px] text-slate-400 font-medium">Account Settings</span>
            </div>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-2xl shadow-slate-200/50 border border-slate-100 z-50 overflow-hidden animate-fade-in ring-1 ring-slate-100">
              <div className="px-5 py-5 bg-gradient-to-br from-slate-50 to-blue-50/30 border-b border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/20">
                    <span className="text-white font-bold text-xl uppercase">
                      {user.name.charAt(0)}
                    </span>
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-slate-900 truncate leading-snug">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate mb-1">{user.email}</p>
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider bg-blue-100/50 px-2.5 py-0.5 rounded-lg border border-blue-200/50 inline-block capitalize">
                      {user.role} Account
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
