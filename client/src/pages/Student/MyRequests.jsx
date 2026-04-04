import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useRequestStore from '../../store/requestStore';
import { FileText, Search, ChevronRight, Hash, Calendar, Layers, MessageSquare } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatDate';

const MyRequests = () => {
  const { status } = useParams();
  const navigate = useNavigate();
  const { requests, fetchRequests, loading, error } = useRequestStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchRequests('student');
  }, [fetchRequests]);

  useEffect(() => {
    if (status) {
      setStatusFilter(status);
    } else {
      setStatusFilter('all');
    }
  }, [status]);

  if (loading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="flex flex-col items-center space-y-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 font-medium animate-pulse">Syncing your requests...</p>
      </div>
    </div>
  );
  
  if (error) return <div className="p-8 text-red-500 glass-card">Error: {error}</div>;

  const filteredRequests = requests.filter(req => {
    const matchSearch = String(req._id).includes(searchTerm) || 
      (req.categoryId?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (req.trackingId || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || req.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const summary = {
    all: requests.length,
    submitted: requests.filter(r => r.status === 'submitted').length,
    in_progress: requests.filter(r => r.status === 'in_progress').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length
  };

  const statusLabel = () => {
    switch(statusFilter) {
      case 'submitted': return 'Submitted Applications';
      case 'in_progress': return 'Active Processing';
      case 'approved': return 'Successful Requests';
      case 'rejected': return 'Returned / Rejected';
      default: return 'All My Submissions';
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 animate-fade-in px-4 md:px-0">
      <div className="border-b border-slate-200 pb-6 uppercase">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          {statusLabel()} <span className="text-blue-600">({filteredRequests.length})</span>
        </h1>
        <p className="text-slate-500 text-sm font-medium normal-case mt-1">Track and manage your requests from submission to final approval.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className={`p-4 rounded-2xl border transition-all ${statusFilter === 'all' ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-white border-slate-100 text-slate-500'}`}>
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">All</p>
          <h2 className="text-xl font-extrabold">{summary.all}</h2>
        </div>
        <div className={`p-4 rounded-2xl border transition-all ${statusFilter === 'submitted' ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-white border-slate-100 text-slate-500'}`}>
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Submitted</p>
          <h2 className="text-xl font-extrabold">{summary.submitted}</h2>
        </div>
        <div className={`p-4 rounded-2xl border transition-all ${statusFilter === 'in_progress' ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-white border-slate-100 text-slate-500'}`}>
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">In Progress</p>
          <h2 className="text-xl font-extrabold">{summary.in_progress}</h2>
        </div>
        <div className={`p-4 rounded-2xl border transition-all ${statusFilter === 'approved' ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-white border-slate-100 text-slate-500'}`}>
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Approved</p>
          <h2 className="text-xl font-extrabold">{summary.approved}</h2>
        </div>
        <div className={`p-4 rounded-2xl border transition-all ${statusFilter === 'rejected' ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-white border-slate-100 text-slate-500'}`}>
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Rejected</p>
          <h2 className="text-xl font-extrabold">{summary.rejected}</h2>
        </div>
      </div>

      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
        <input 
          type="text" 
          placeholder="Search by category, tracking ID, or notes..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input-field pl-11 shadow-sm h-12 bg-white"
        />
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto text-[13px]">
          <table className="min-w-full divide-y divide-slate-100">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Tracking Reference</th>
                <th className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Subject & Remarks</th>
                <th className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Submission Date</th>
                <th className="px-6 py-4 text-center text-[11px] font-bold text-slate-400 uppercase tracking-widest">Current Status</th>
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
                      <p className="text-slate-500 font-bold">No submissions match your view</p>
                      <p className="text-slate-400 text-xs mt-1">Try searching for something else or check a different tab</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => (
                  <tr 
                    key={req._id} 
                    onClick={() => navigate(`/student/requests/${req._id}`)}
                    className="hover:bg-blue-50/30 cursor-pointer group transition-all"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center space-x-3">
                         <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-white transition-colors">
                           <Hash size={16} />
                         </div>
                         <div className="font-bold text-slate-900">{req.trackingId || req._id.toString().substring(0, 8)}</div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col space-y-1">
                        <div className="flex items-center text-slate-800 font-bold">
                          <Layers size={14} className="mr-2 text-blue-500" /> {req.categoryId?.name}
                        </div>
                        <div className="flex items-center text-slate-400 font-medium max-w-xs truncate" title={req.approvalChain?.filter(s => s.remarks).map(s => `${s.approverId?.name}: ${s.remarks}`).join('\n')}>
                          <MessageSquare size={12} className="mr-2 flex-shrink-0" />
                          {req.approvalChain?.filter(s => s.remarks).map(s => `${s.approverId?.name || 'Staff'}: ${s.remarks}`).join(' | ') || 'No official remarks yet'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center font-bold text-slate-600">
                        <Calendar size={14} className="mr-2 text-slate-300" /> {formatDate(req.createdAt)}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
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

export default MyRequests;
