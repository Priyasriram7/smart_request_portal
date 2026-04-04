import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { timeAgo } from '../utils/formatDate';

const RequestCard = ({ request, rolePath }) => {
  return (
    <Link to={`/${rolePath}/requests/${request._id}`} className="block">
      <div className={`bg-white rounded-xl shadow-sm border border-gray-100 hover:border-blue-300 transition-all duration-200 p-5 transform hover:-translate-y-1 group cursor-pointer hover:shadow-md transition-shadow ${
        request.status === 'submitted' ? 'border-l-4 border-blue-400' :
        request.status === 'in_progress' ? 'border-l-4 border-yellow-400' :
        request.status === 'approved' ? 'border-l-4 border-green-400' :
        request.status === 'rejected' ? 'border-l-4 border-red-400' : ''
      }`}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-base font-semibold text-gray-800 group-hover:text-blue-700 transition-colors">
              {request.categoryId?.name || 'Unknown Category'}
            </h3>
            {request.categoryId?.teamId?.name && (
              <p className="text-sm text-gray-500 mt-1">
                Dept: {request.categoryId.teamId.name}
              </p>
            )}
            {request.studentId && rolePath !== 'student' && (
              <p className="text-sm text-gray-600 mt-1 font-medium">
                <span className="font-medium">Student:</span> <span className="font-normal">{request.studentId.name}</span>
              </p>
            )}
          </div>
          <StatusBadge status={request.status} />
        </div>
        <div className="flex justify-between items-end mt-4 pt-4 border-t border-gray-50">
          <div className="text-xs text-gray-400 font-normal">
            {request.trackingId || `...${request._id.slice(-6)}`}
          </div>
          <div className="text-xs text-gray-400 font-light bg-gray-50 px-2 py-1 rounded">
            {timeAgo(request.createdAt)}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default RequestCard;
