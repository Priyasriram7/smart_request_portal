import React from 'react';

const StatusBadge = ({ status }) => {
  const getStatusColor = (s) => {
    switch (s) {
      case 'submitted':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formattedStatus = status ? status.replace('_', ' ').toUpperCase() : 'UNKNOWN';

  return (
    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(status)} shadow-sm`}>
      {formattedStatus}
    </span>
  );
};

export default StatusBadge;
