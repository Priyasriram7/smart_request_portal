import React from 'react';
import { NavLink } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { LayoutDashboard, CheckSquare, Settings, Users, ClipboardList, GraduationCap, BarChart2, Clock, Activity, CheckCircle, XCircle, List, LogOut } from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuthStore();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const navItemClass = ({ isActive }) =>
    `flex items-center px-4 py-3 mt-1.5 text-sm transition-all duration-200 rounded-xl group/nav ${
      isActive 
        ? 'bg-blue-600/15 text-blue-400 font-semibold border-l-4 border-blue-500' 
        : 'text-slate-300 font-medium hover:bg-white/5 hover:text-white'
    }`;

  const renderLinks = () => {
    switch (user.role) {
      case 'superadmin':
        return (
          <div className="space-y-1">
            <NavLink to="/superadmin/dashboard" className={navItemClass}>
              <LayoutDashboard size={20} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> Dashboard
            </NavLink>
            <NavLink to="/superadmin/teams" className={navItemClass}>
              <Settings size={20} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> Teams
            </NavLink>
            <NavLink to="/superadmin/academic-departments" className={navItemClass}>
              <GraduationCap size={20} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> Academic Depts
            </NavLink>
            <NavLink to="/superadmin/categories" className={navItemClass}>
              <ClipboardList size={20} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> Categories
            </NavLink>
            <NavLink to="/superadmin/users" className={navItemClass}>
              <Users size={20} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> Users
            </NavLink>
          </div>
        );
      case 'staff':
        return (
          <div className="space-y-1">
            <p className="px-4 py-2 text-[10px] uppercase tracking-widest text-slate-500 font-bold">Requests Overview</p>
            <NavLink to="/staff/dashboard/pending" className={navItemClass}>
              <Clock size={18} className="mr-3 opacity-80 group-hover/nav:rotate-12 transition-transform" /> Pending Actions
            </NavLink>
            <NavLink to="/staff/dashboard/in-progress" className={navItemClass}>
              <Activity size={18} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> In Progress
            </NavLink>
            <NavLink to="/staff/dashboard/approved" className={navItemClass}>
              <CheckCircle size={18} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> Your Approvals
            </NavLink>
            <NavLink to="/staff/dashboard/rejected" className={navItemClass}>
              <XCircle size={18} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> Your Rejections
            </NavLink>
            <NavLink to="/staff/dashboard/all" className={navItemClass}>
              <List size={18} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> All Requests
            </NavLink>
            <p className="px-4 py-2 mt-4 text-[10px] uppercase tracking-widest text-slate-500 font-bold">Performance</p>
            <NavLink to="/staff/analytics" className={navItemClass}>
              <BarChart2 size={18} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> My Analytics
            </NavLink>
          </div>
        );
      case 'student':
        return (
          <div className="space-y-1">
            <p className="px-4 py-2 text-[10px] uppercase tracking-widest text-slate-500 font-bold">Quick Actions</p>
            <NavLink to="/student/dashboard" className={navItemClass}>
              <LayoutDashboard size={18} className="mr-3 opacity-80 group-hover/nav:rotate-12 transition-transform" /> Start New Request
            </NavLink>
            <p className="px-4 py-2 mt-4 text-[10px] uppercase tracking-widest text-slate-500 font-bold">Manage Submissions</p>
            <NavLink to="/student/requests/all" className={navItemClass}>
              <List size={18} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> All My Requests
            </NavLink>
            <NavLink to="/student/requests/submitted" className={navItemClass}>
              <Clock size={18} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> Submitted
            </NavLink>
            <NavLink to="/student/requests/in-progress" className={navItemClass}>
              <Activity size={18} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> In Progress
            </NavLink>
            <NavLink to="/student/requests/approved" className={navItemClass}>
              <CheckCircle size={18} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> Approved
            </NavLink>
            <NavLink to="/student/requests/rejected" className={navItemClass}>
              <XCircle size={18} className="mr-3 opacity-80 group-hover/nav:scale-110 transition-transform" /> Rejected
            </NavLink>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col w-[280px] h-screen bg-[#0f172a] border-r border-white/5 relative z-10 antialiased overflow-hidden">
      <div className="p-8 pb-4">
        <div className="flex items-center space-x-3 mb-2 animate-fade-in">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <ClipboardList className="text-white" size={24} />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">SmartPortal</h2>
        </div>
        <div className="flex items-center space-x-2 px-1">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <p className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">
            {user.role} Space
          </p>
        </div>
      </div>

      <div className="flex-1 mt-6 px-4 overflow-y-auto no-scrollbar">
        <nav className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
          {renderLinks()}
        </nav>
      </div>

      <div className="p-4 mt-auto border-t border-white/5 animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <button 
          onClick={handleLogout}
          className="w-full flex items-center px-4 py-3 text-slate-400 transition-all duration-300 rounded-xl hover:bg-red-500/10 hover:text-red-400 group/logout font-medium text-sm"
        >
          <LogOut size={18} className="mr-3 opacity-70 group-hover/logout:translate-x-1 transition-transform" /> 
          Sign Out
        </button>
        <div className="mt-4 px-2 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center border border-white/10">
             <span className="text-[10px] font-bold text-blue-400 uppercase">{user.name?.substring(0,2)}</span>
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-[12px] font-semibold text-white/90 truncate">{user.name}</span>
            <span className="text-[10px] text-slate-500 truncate">{user.email}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
