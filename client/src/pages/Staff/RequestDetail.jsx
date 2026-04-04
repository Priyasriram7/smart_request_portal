import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useRequestStore from '../../store/requestStore';
import api from '../../api/axiosInstance';
import StatusBadge from '../../components/StatusBadge';
import ApprovalChainProgress from '../../components/ApprovalChainProgress';
import { formatDate } from '../../utils/formatDate';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';

const StaffRequestDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { selectedRequest, fetchRequestById, loading, error, clearSelectedRequest } = useRequestStore();
  
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchRequestById(id, 'staff');
    return () => clearSelectedRequest();
  }, [id, fetchRequestById, clearSelectedRequest]);

  const handleAction = async (actionType) => {
    if (!window.confirm(`Are you sure you want to ${actionType.toUpperCase()} this request?`)) return;
    setActionLoading(true);
    try {
      await api.put(`/staff/requests/${id}/act`, { action: actionType, remarks });
      fetchRequestById(id, 'staff');
      setRemarks('');
      alert(`Request has been ${actionType}d.`);
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading || !selectedRequest) return <div className="p-8">Loading request details...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;

  const req = selectedRequest;

  // Determine if staff can take action right now
  const isPending = req.status === 'submitted' || req.status === 'in_progress';
  
  // Actually, any staff present in the matched dept can approve, 
  // but if the app enforces rigid levels, we might check if this staff is meant for this level.
  // For simplicity, if it's pending and it's visible to them, they can act.

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <button onClick={() => navigate('/staff/dashboard')} className="flex items-center text-blue-600 hover:text-blue-800 font-medium mb-6 transition-colors">
        <ArrowLeft size={18} className="mr-2" /> Back to Requests
      </button>

      <div className="flex flex-col md:flex-row gap-6 mb-8">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-800">{req.categoryId?.name}</h1>
          <p className="text-gray-400 text-sm font-normal mt-1">Request ID: <span className="font-mono text-gray-400 font-normal">{req.trackingId || req._id}</span></p>
        </div>
        <div className="flex items-start">
          <StatusBadge status={req.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Form Data Display */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
              <h3 className="text-base font-semibold text-gray-800">Submitted Form Information</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
                {Object.entries(req.formData || {}).map(([key, value]) => (
                  <div key={key}>
                    <p className="text-sm font-medium text-gray-500 mb-1">{key}</p>
                    <p className="text-sm font-normal text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-100 break-words">{String(value)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Area for Staff */}
          {isPending && (
            <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden relative">
              <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
              <div className="px-6 py-4 border-b border-gray-100 bg-blue-50/50 flex justify-between items-center">
                <h3 className="text-lg font-semibold text-blue-900">Take Action (Level {req.currentLevel})</h3>
              </div>
              <div className="p-6">
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Remarks</label>
                  <textarea 
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    rows="3" 
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition resize-none text-sm font-normal"
                    placeholder="Provide any comments or reason for your decision..."
                  ></textarea>
                </div>
                
                <div className="flex gap-4">
                  <button 
                    onClick={() => handleAction('approve')}
                    disabled={actionLoading}
                    className="flex-1 flex justify-center items-center py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 shadow-sm transition disabled:opacity-50"
                  >
                    <CheckCircle size={20} className="mr-2" /> Approve Request
                  </button>
                  <button 
                    onClick={() => handleAction('reject')}
                    disabled={actionLoading}
                    className="flex-1 flex justify-center items-center py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 shadow-sm transition disabled:opacity-50"
                  >
                    <XCircle size={20} className="mr-2" /> Reject Request
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-8">
          {/* Applicant Summary */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-base font-semibold text-gray-800 mb-4 pb-2 border-b">Applicant Details</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Name</p>
                <p className="text-sm font-normal text-gray-800">{req.studentId?.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Email</p>
                <p className="text-sm font-normal text-gray-800">{req.studentId?.email}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Submitted On</p>
                <p className="text-sm font-normal text-gray-800">{formatDate(req.createdAt)}</p>
              </div>
            </div>
          </div>

          {/* Progress Tracker */}
          <ApprovalChainProgress chainData={req.approvalChain} currentLevel={req.currentLevel} />
        </div>
      </div>
    </div>
  );
};

export default StaffRequestDetail;
