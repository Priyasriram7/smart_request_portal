import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useRequestStore from '../../store/requestStore';
import StatusBadge from '../../components/StatusBadge';
import ApprovalChainProgress from '../../components/ApprovalChainProgress';
import { formatDate } from '../../utils/formatDate';
import { ArrowLeft } from 'lucide-react';

const StudentRequestDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { selectedRequest, fetchRequestById, loading, error, clearSelectedRequest } = useRequestStore();

  useEffect(() => {
    fetchRequestById(id, 'student');
    return () => clearSelectedRequest();
  }, [id, fetchRequestById, clearSelectedRequest]);

  if (loading || !selectedRequest) return <div className="p-8 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;

  const req = selectedRequest;

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <button onClick={() => navigate('/student/requests')} className="flex items-center text-blue-600 hover:text-blue-800 font-medium mb-6 transition-colors">
        <ArrowLeft size={18} className="mr-2" /> Back to My Requests
      </button>

      <div className="flex flex-col md:flex-row gap-6 mb-8 justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{req.categoryId?.name}</h1>
          <p className="text-gray-400 text-sm font-normal mt-1">Tracking ID: <span className="font-mono text-gray-400 font-normal">{req.trackingId || req._id}</span></p>
        </div>
        <div className="flex flex-col items-end">
          <StatusBadge status={req.status} />
          <span className="text-sm text-gray-400 font-medium mt-3">Submitted: {formatDate(req.createdAt)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Progress Tracker */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <ApprovalChainProgress chainData={req.approvalChain} currentLevel={req.currentLevel} />
          </div>

          {/* Form Data Display */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-8 py-5 border-b border-gray-100 bg-gray-50/50">
              <h3 className="text-base font-semibold text-gray-800">Your Submitted Data</h3>
            </div>
            <div className="p-8">
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
                  {Object.entries(req.formData || {}).map(([key, value]) => (
                    <div key={key}>
                      <p className="text-sm font-medium text-gray-500 mb-2">{key}</p>
                      <p className="text-sm font-normal text-gray-800 bg-white p-3 rounded shadow-sm border border-gray-100 break-words">{String(value)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-md">
            <h3 className="font-bold mb-2">Need Help?</h3>
            <p className="text-blue-100 text-sm mb-4 leading-relaxed">If you have any questions about this request's workflow or if it's taking too long, please contact your team coordinator.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentRequestDetail;
