import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useRequestStore from '../../store/requestStore';
import { Search, FileText, ChevronRight, Activity, Clock, CheckCircle, XCircle } from 'lucide-react';
import api from '../../api/axiosInstance';
import useAuthStore from '../../store/authStore';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatDate';

const StaffDashboard = () => {
  const { status } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { requests, fetchRequests, loading, error } = useRequestStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('submitted');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [summary, setSummary] = useState({ pending: 0, approved: 0, rejected: 0 });

  useEffect(() => {
    if (status) {
      const statusMap = {
        'pending': 'submitted',
        'in-progress': 'in_progress',
        'approved': 'approved',
        'rejected': 'rejected',
        'all': 'all'
      };
      setStatusFilter(statusMap[status] || 'submitted');
    } else {
      setStatusFilter('submitted');
    }
  }, [status]);

  useEffect(() => {
    fetchRequests('staff');
    api.get('/staff/requests/summary').then(res => {
      setSummary(res.data);
    }).catch(err => console.error(err));
  }, [fetchRequests]);

  if (loading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="flex flex-col items-center space-y-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 font-medium animate-pulse">Standardizing your workspace...</p>
      </div>
    </div>
  );
  
  if (error) return <div className="p-8 text-red-500 glass-card">Error: {error}</div>;

  const uniqueCategories = [...new Set(requests.map(req => req.categoryId?.name).filter(Boolean))];

  const getMyActions = (req) => {
    const myInternalSteps = req.approvalChain?.filter(s => {
      const stepApproverId = s.approverId?._id || s.approverId;
      return stepApproverId?.toString() === user?._id?.toString();
    }) || [];

    const currentStep = req.approvalChain?.find(s => s.level === req.currentLevel);
    const currentApproverId = currentStep?.approverId?._id || currentStep?.approverId;
    const isCurrentlyMyTurn = currentApproverId?.toString() === user?._id?.toString() && 
                             req.status !== 'approved' && 
                             req.status !== 'rejected';

    return {
      hasApproved: myInternalSteps.some(s => s.status === 'approved'),
      hasRejected: myInternalSteps.some(s => s.status === 'rejected'),
      isCurrentlyMyTurn
    };
  };

  const filteredRequests = requests.filter(req => {
    const { hasApproved, hasRejected, isCurrentlyMyTurn } = getMyActions(req);
    
    const matchSearch = String(req._id).includes(searchTerm) || 
      (req.studentId?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (req.trackingId || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = categoryFilter === 'all' || req.categoryId?.name === categoryFilter;
    
    let matchStatus = false;
    if (statusFilter === 'all') matchStatus = true;
    else if (statusFilter === 'submitted') matchStatus = isCurrentlyMyTurn;
    else if (statusFilter === 'approved') matchStatus = hasApproved && req.status === 'approved';
    else if (statusFilter === 'rejected') matchStatus = hasRejected;
    else if (statusFilter === 'in_progress') matchStatus = req.status === 'in_progress' && (hasApproved || hasRejected);
    
    return matchSearch && matchStatus && matchCategory;
  });

  const getActiveTabTitle = () => {
    switch(statusFilter) {
      case 'submitted': return `Pending Actions (${summary.pending})`;
      case 'in_progress': return `In Progress (${summary.inProgress || 0})`;
      case 'approved': return `Your Approvals (${summary.approved})`;
      case 'rejected': return `Your Rejections (${summary.rejected})`;
      default: return `All Requests (${requests.length})`;
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 animate-fade-in">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-slate-200">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{getActiveTabTitle()}</h1>
          <p className="text-slate-500 text-sm font-medium">Manage and process student applications efficiently.</p>
        </div>
      </div>

      {/* Summary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {(statusFilter === 'all' || statusFilter === 'submitted') && (
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Pending</p>
              <h2 className="text-2xl font-extrabold text-slate-800">{summary.pending}</h2>
            </div>
          </div>
        )}
        {(statusFilter === 'all' || statusFilter === 'in_progress') && (
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-center space-x-4">
            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
              <Activity size={24} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">In Progress</p>
              <h2 className="text-2xl font-extrabold text-slate-800">{summary.inProgress || 0}</h2>
            </div>
          </div>
        )}
        {(statusFilter === 'all' || statusFilter === 'approved') && (
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-center space-x-4">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
              <CheckCircle size={24} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Approved</p>
              <h2 className="text-2xl font-extrabold text-slate-800">{summary.approved}</h2>
            </div>
          </div>
        )}
        {(statusFilter === 'all' || statusFilter === 'rejected') && (
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-center space-x-4">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center">
              <XCircle size={24} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Rejected</p>
              <h2 className="text-2xl font-extrabold text-slate-800">{summary.rejected}</h2>
            </div>
          </div>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col lg:flex-row gap-6">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search by student name or tracking ID..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-11 shadow-none bg-slate-50/50 border-transparent focus:bg-white h-11"
          />
        </div>
        
        {uniqueCategories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button 
              onClick={() => setCategoryFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${categoryFilter === 'all' ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
            >
              ALL CATEGORIES
            </button>
            {uniqueCategories.map(cat => (
              <button 
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${categoryFilter === cat ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
              >
                {cat.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Student Information</th>
                <th className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Category / Level</th>
                <th className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Received Date</th>
                <th className="px-6 py-4 text-center text-[11px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-20 text-center">
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4">
                        <FileText size={32} className="text-slate-200" />
                      </div>
                      <p className="text-slate-500 font-bold">No applications found</p>
                      <p className="text-slate-400 text-xs mt-1">Try clearing your filters or search term</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => (
                  <tr 
                    key={req._id} 
                    onClick={() => navigate(`/staff/requests/${req._id}`)}
                    className="hover:bg-blue-50/30 cursor-pointer group transition-all"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 group-hover:bg-white transition-colors uppercase font-bold text-slate-500 text-xs">
                          {req.studentId?.name?.charAt(0)}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900 capitalize">{req.studentId?.name}</div>
                          <div className="text-[11px] text-slate-400 font-medium">{req.studentId?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-sm font-bold text-slate-700">{req.categoryId?.name}</div>
                      <div className="text-[11px] text-slate-400 font-medium uppercase tracking-tighter">Level {req.currentLevel} Processing</div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-sm font-semibold text-slate-600">{formatDate(req.createdAt)}</div>
                      <div className="text-[11px] text-slate-400 font-medium italic">Standard Response</div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                        <ChevronRight size={18} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;
